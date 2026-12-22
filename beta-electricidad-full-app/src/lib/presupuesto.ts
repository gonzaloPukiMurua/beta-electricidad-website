// Lista para presupuestar (REQ-029, D-008): vive SOLO en el navegador del
// visitante (localStorage) y se envía por WhatsApp o email. No guarda precios:
// los vigentes llegan del servidor en cada visita. Sin datos personales del
// lado servidor.

import { useSyncExternalStore } from "react";
import { formatoPrecio, textoBulto, type Bulto } from "@/lib/catalogo";

// `cant` cuenta bultos si el producto tiene bulto (2 varillas), si no, unidades del ERP.
export type ItemLista = { codigo: number; nombre: string; slug: string; cant: number; bulto?: Bulto };
type NuevoItem = Omit<ItemLista, "cant">;

const CLAVE = "beta.presupuesto.v1";
export const MAX_ITEMS = 100;
export const MAX_CANT = 9999;

let cache: ItemLista[] = [];
let cargado = false;
const oyentes = new Set<() => void>();
const VACIA: ItemLista[] = [];

function leer(): ItemLista[] {
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    if (!Array.isArray(crudo)) return [];
    return crudo
      .filter((x) => Number.isInteger(x?.codigo) && typeof x?.nombre === "string")
      .map((x) => ({
        codigo: x.codigo, nombre: x.nombre, slug: String(x.slug ?? x.codigo), cant: acotar(x.cant),
        bulto: x.bulto && typeof x.bulto.nombre === "string" && Number(x.bulto.cantidad) > 0
          ? { nombre: x.bulto.nombre, cantidad: Number(x.bulto.cantidad), unidad: String(x.bulto.unidad ?? "u") }
          : undefined,
      }))
      .slice(0, MAX_ITEMS);
  } catch {
    return []; // modo privado, almacenamiento bloqueado o dato corrupto
  }
}

function guardar(lista: ItemLista[]) {
  cache = lista;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    // sin almacenamiento: la lista funciona igual mientras la pestaña esté abierta
  }
  oyentes.forEach((f) => f());
}

function acotar(n: unknown): number {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) ? Math.min(MAX_CANT, Math.max(1, v)) : 1;
}

function suscribir(f: () => void) {
  oyentes.add(f);
  const otraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      cache = leer();
      f();
    }
  };
  window.addEventListener("storage", otraPestana);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otraPestana);
  };
}

function instantanea(): ItemLista[] {
  if (!cargado) {
    cache = leer();
    cargado = true;
  }
  return cache;
}

export function useLista(): ItemLista[] {
  return useSyncExternalStore(suscribir, instantanea, () => VACIA);
}

export function agregar(p: NuevoItem, cant = 1) {
  const lista = instantanea();
  const i = lista.findIndex((x) => x.codigo === p.codigo);
  if (i >= 0) {
    guardar(lista.map((x, j) => (j === i ? { ...x, ...p, cant: acotar(x.cant + cant) } : x)));
  } else if (lista.length < MAX_ITEMS) {
    guardar([...lista, { ...p, cant: acotar(cant) }]);
  }
}

export function cambiarCantidad(codigo: number, cant: number) {
  guardar(instantanea().map((x) => (x.codigo === codigo ? { ...x, cant: acotar(cant) } : x)));
}

export function quitar(codigo: number) {
  guardar(instantanea().filter((x) => x.codigo !== codigo));
}

export function vaciar() {
  guardar([]);
}

// Precio vigente por unidad del ERP, por código (solo los que tienen precio).
export type Precios = Record<number, number>;

// Cantidad en unidades del ERP (2 varillas de 3 m → 6).
export function cantidadErp(x: ItemLista): number {
  return x.bulto ? x.cant * x.bulto.cantidad : x.cant;
}

export function subtotal(x: ItemLista, precios: Precios): number | null {
  const p = precios[x.codigo];
  return p ? p * cantidadErp(x) : null;
}

// Total solo si todos los productos tienen precio; si falta alguno, null.
export function totalLista(lista: ItemLista[], precios: Precios): number | null {
  let total = 0;
  for (const x of lista) {
    const s = subtotal(x, precios);
    if (s === null) return null;
    total += s;
  }
  return total;
}

// La cantidad que va primero es la del ERP (metros, unidades), lista para cargar.
export function lineaItem(x: ItemLista, precios: Precios = {}): string {
  const s = subtotal(x, precios);
  const precio = s === null ? "" : ` - ${formatoPrecio(s)}`;
  if (!x.bulto) return `${x.cant} x [${x.codigo}] ${x.nombre}${precio}`;
  const total = cantidadErp(x).toLocaleString("es-AR");
  return `${total} ${x.bulto.unidad} (${x.cant} ${textoBulto(x.bulto, x.cant)}) x [${x.codigo}] ${x.nombre}${precio}`;
}

// Formato pensado para cargarlo directo como presupuesto en el ERP.
export function mensajeLista(
  lista: ItemLista[],
  datos: { nombre?: string; localidad?: string; notas?: string },
  precios: Precios = {},
): string {
  const total = totalLista(lista, precios);
  const lineas = [
    "Pedido de cotización - Beta Electricidad",
    "",
    ...lista.map((x) => lineaItem(x, precios)),
    "",
    `${lista.length} ${lista.length === 1 ? "producto" : "productos"}.`,
  ];
  if (total !== null) lineas.push(`Total según la web, en un pago: ${formatoPrecio(total)}`);
  if (datos.nombre?.trim()) lineas.push(`Nombre: ${datos.nombre.trim()}`);
  if (datos.localidad?.trim()) lineas.push(`Localidad: ${datos.localidad.trim()}`);
  if (datos.notas?.trim()) lineas.push(`Notas: ${datos.notas.trim()}`);
  return lineas.join("\n");
}
