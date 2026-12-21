"""
sincronizar_erp.py
------------------
Sincronización automática ERP → Supabase en un solo paso, pensada para la
tarea programada de Windows. Reemplaza el flujo manual de tres pasos
(exportar_catalogo → detectar_cambios → sincronizar_db) para el uso diario.

Qué hace:
    1. Copia los DBF que necesita (ARTICULO, STOCK, LISTAS, RUBROS, MARCAS)
       a una carpeta temporal y lee la copia. Nunca abre ni escribe los
       archivos del ERP para nada más que copiarlos.
    2. Lee la tabla `productos` de Supabase (paginada).
    3. Sube solo los artículos nuevos o con cambios (precio, costo, stock,
       listas, nombre, rubro, marca, código alternativo).
    4. Marca como inactivos los que ya no están activos en el ERP.

Frenos de seguridad (salvo --forzar):
    * Si el ERP devuelve menos del 90 % de los artículos activos de Supabase,
      no escribe nada (lectura incompleta o carpeta equivocada).
    * Si habría que desactivar más de 200 artículos de una vez, no escribe nada.

USO:
    python sincronizar_erp.py                    # sincroniza
    python sincronizar_erp.py --dry-run          # muestra qué cambiaría, no escribe
    python sincronizar_erp.py --datos "C:/a/datos"

Requiere .env con SUPABASE_URL y SUPABASE_KEY (sb_secret_). Deja un registro
en logs/sincronizar_erp.log (la carpeta logs/ está ignorada en git).
Código de salida: 0 bien, 1 error, 2 frenado por un control de seguridad.
"""

import argparse
import json
import os
import shutil
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path

import requests
from dotenv import load_dotenv

from exportar_catalogo import extraer_articulos
from sincronizar_db import fila_a_registro

AQUI = Path(__file__).resolve().parent
DBFS = ["ARTICULO.DBF", "STOCK.DBF", "LISTAS.DBF", "RUBROS.DBF", "MARCAS.DBF"]
TABLA = "productos"
LOTE = 200
MIN_PROPORCION = 0.90
MAX_DESACTIVAR = 200
LOG = AQUI / "logs" / "sincronizar_erp.log"


def log(msg: str) -> None:
    linea = f"{datetime.now():%Y-%m-%d %H:%M:%S}  {msg}"
    print(linea, flush=True)
    LOG.parent.mkdir(exist_ok=True)
    with LOG.open("a", encoding="utf-8") as f:
        f.write(linea + "\n")


def leer_erp(datos: Path) -> dict[int, dict]:
    """Copia los DBF a una carpeta temporal y devuelve {codigo: registro}."""
    with tempfile.TemporaryDirectory(prefix="beta_erp_") as tmp:
        tmp = Path(tmp)
        for nombre in DBFS:
            origen = datos / nombre
            if not origen.exists():
                raise FileNotFoundError(f"No está {origen}")
            for intento in range(3):
                try:
                    shutil.copyfile(origen, tmp / nombre)
                    break
                except PermissionError:
                    if intento == 2:
                        raise
                    time.sleep(5)
        filas = extraer_articulos(tmp, solo_con_stock=False, solo_publicados=False)
    if not filas:
        return {}
    columnas = list(filas[0].keys())
    erp = {}
    for f in filas:
        r = fila_a_registro(f, columnas)
        if r.get("codigo") is None or not str(r.get("nombre") or "").strip():
            continue
        erp[int(r["codigo"])] = r
    return erp


class Supabase:
    def __init__(self, url: str, key: str):
        self.url = url.rstrip("/") + "/rest/v1/" + TABLA
        self.h = {"apikey": key, "Authorization": f"Bearer {key}",
                  "Content-Type": "application/json"}

    def columnas(self) -> list[str]:
        r = requests.get(f"{self.url}?select=*&limit=1", headers=self.h, timeout=60)
        r.raise_for_status()
        fila = r.json()
        if not fila:
            raise RuntimeError("La tabla productos está vacía: usá la carga inicial.")
        return list(fila[0].keys())

    def leer(self, cols: list[str]) -> dict[int, dict]:
        datos, desde, pagina = {}, 0, 1000
        sel = ",".join(cols)
        while True:
            r = requests.get(f"{self.url}?select={sel}&order=codigo",
                             headers={**self.h, "Range": f"{desde}-{desde + pagina - 1}"},
                             timeout=60)
            r.raise_for_status()
            lote = r.json()
            for x in lote:
                datos[int(x["codigo"])] = x
            if len(lote) < pagina:
                return datos
            desde += pagina

    def upsert(self, filas: list[dict]) -> None:
        h = {**self.h, "Prefer": "resolution=merge-duplicates,return=minimal"}
        for intento in range(3):
            r = requests.post(f"{self.url}?on_conflict=codigo", headers=h,
                              data=json.dumps(filas), timeout=60)
            if r.status_code in (200, 201, 204):
                return
            if intento == 2:
                raise RuntimeError(f"upsert {r.status_code}: {r.text[:200]}")
            time.sleep(3)

    def desactivar(self, codigos: list[int]) -> None:
        for i in range(0, len(codigos), LOTE):
            parte = ",".join(str(c) for c in codigos[i:i + LOTE])
            r = requests.patch(f"{self.url}?codigo=in.({parte})",
                               headers={**self.h, "Prefer": "return=minimal"},
                               data=json.dumps({"activo": False, "stock": 0}), timeout=60)
            if r.status_code not in (200, 204):
                raise RuntimeError(f"desactivar {r.status_code}: {r.text[:200]}")


def distinto(a, b) -> bool:
    if isinstance(a, (int, float)) or isinstance(b, (int, float)):
        try:
            # Supabase guarda 2 decimales y el ERP a veces tiene 3 (4552,325 → 4552,33).
            return abs(float(a or 0) - float(b or 0)) > 0.006
        except (TypeError, ValueError):
            return True
    return (str(a).strip() if a is not None else "") != (str(b).strip() if b is not None else "")


def main() -> int:
    ap = argparse.ArgumentParser(description="Sincroniza el ERP con Supabase.")
    ap.add_argument("--datos", default=r"C:\a\datos", help="carpeta de los DBF del ERP")
    ap.add_argument("--dry-run", action="store_true", help="no escribe en Supabase")
    ap.add_argument("--forzar", action="store_true", help="saltea los frenos de seguridad")
    args = ap.parse_args()

    load_dotenv(AQUI / ".env")
    url, key = os.getenv("SUPABASE_URL", ""), os.getenv("SUPABASE_KEY", "")
    if not url or not key.startswith("sb_secret_"):
        log("ERROR: faltan SUPABASE_URL o SUPABASE_KEY (sb_secret_) en .env")
        return 1

    modo = " [DRY-RUN]" if args.dry_run else ""
    log(f"Inicio{modo}")
    try:
        erp = leer_erp(Path(args.datos))
        sb = Supabase(url, key)
        cols_sb = sb.columnas()
        actual = sb.leer([c for c in cols_sb if c not in ("id", "publicado_web", "en_oferta",
                                                           "actualizado_en", "creado_en")])
    except Exception as e:
        log(f"ERROR leyendo datos: {e}")
        return 1

    activos_sb = {k for k, v in actual.items() if v.get("activo")}
    log(f"ERP: {len(erp)} activos. Supabase: {len(actual)} filas, {len(activos_sb)} activas.")

    extra = sorted({c for r in erp.values() for c in r} - set(cols_sb))
    if extra:
        log(f"AVISO: columnas del ERP que no existen en Supabase, no se suben: {', '.join(extra)}")

    cambios, nuevos, detalle = [], 0, {}
    for cod, r in erp.items():
        r = {k: v for k, v in r.items() if k in cols_sb}
        viejo = actual.get(cod)
        if viejo is None:
            cambios.append(r)
            nuevos += 1
            continue
        dif = [k for k, v in r.items() if distinto(v, viejo.get(k))]
        if dif:
            cambios.append(r)
            for k in dif:
                detalle[k] = detalle.get(k, 0) + 1
    desactivar = sorted(activos_sb - set(erp))

    log(f"A subir: {len(cambios)} ({nuevos} nuevos). A desactivar: {len(desactivar)}.")
    if detalle:
        log("Campos cambiados: " + ", ".join(f"{k} {n}" for k, n in sorted(detalle.items(), key=lambda x: -x[1])))

    if not args.forzar:
        if activos_sb and len(erp) < MIN_PROPORCION * len(activos_sb):
            log(f"FRENADO: el ERP trajo {len(erp)} artículos, menos del 90 % de los "
                f"{len(activos_sb)} activos. No se escribió nada.")
            return 2
        if len(desactivar) > MAX_DESACTIVAR:
            log(f"FRENADO: habría que desactivar {len(desactivar)} (máx. {MAX_DESACTIVAR}). "
                "No se escribió nada. Revisá y corré con --forzar si es correcto.")
            return 2

    if args.dry_run:
        log("[DRY-RUN] No se escribió nada.")
        return 0

    try:
        for i in range(0, len(cambios), LOTE):
            sb.upsert(cambios[i:i + LOTE])
        if desactivar:
            sb.desactivar(desactivar)
    except Exception as e:
        log(f"ERROR escribiendo en Supabase: {e}")
        return 1

    log(f"Listo: {len(cambios)} actualizados, {len(desactivar)} desactivados.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
