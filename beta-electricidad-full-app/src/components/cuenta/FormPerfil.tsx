"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { guardarPerfil, type ResultadoPerfil } from "@/app/(marketing)/cuenta/acciones";
import { useSesion } from "./Sesion";

export type Perfil = { nombre: string; whatsapp: string; localidad: string; cuit: string | null; matricula: string | null };

const campo = "h-11 w-full rounded-lg border border-[var(--outline-variant)] bg-white px-3 text-sm focus:border-[var(--primary)] focus:outline-none";

export function FormPerfil({ perfil }: { perfil: Perfil | null }) {
  const [res, accion, guardando] = useActionState<ResultadoPerfil | null, FormData>(guardarPerfil, null);
  const { recargar } = useSesion();
  const router = useRouter();

  useEffect(() => {
    if (res?.ok) {
      recargar();       // precios y estado para el resto de la web
      router.refresh(); // el cartel de estado de esta página
    }
  }, [res, recargar, router]);

  return (
    <form action={accion} className="mt-6 grid gap-4 rounded-xl border border-[var(--outline-variant)]/60 bg-white p-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm sm:col-span-2">
        Nombre y apellido o razón social
        <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" defaultValue={perfil?.nombre} className={campo} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        WhatsApp
        <input name="whatsapp" required inputMode="tel" autoComplete="tel" placeholder="3548 123456" maxLength={30} defaultValue={perfil?.whatsapp} className={campo} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Localidad
        <input name="localidad" required minLength={2} maxLength={60} autoComplete="address-level2" defaultValue={perfil?.localidad} className={campo} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        CUIT <span className="text-xs text-[var(--on-surface-variant)]">(opcional, si necesitás factura A)</span>
        <input name="cuit" inputMode="numeric" maxLength={20} defaultValue={perfil?.cuit ?? ""} className={campo} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Matrícula <span className="text-xs text-[var(--on-surface-variant)]">(opcional)</span>
        <input name="matricula" maxLength={40} defaultValue={perfil?.matricula ?? ""} className={campo} />
      </label>
      <p className="text-xs text-[var(--on-surface-variant)] sm:col-span-2">
        Usamos estos datos solo para responderte los presupuestos. No los compartimos con nadie.
      </p>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={guardando}
          className="h-11 rounded-lg bg-[var(--primary)] px-6 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
          {guardando ? "Guardando…" : perfil ? "Guardar cambios" : "Terminar registro"}
        </button>
        {res && <span role="status" className={`text-sm ${res.ok ? "text-emerald-700" : "text-[var(--secondary)]"}`}>{res.mensaje}</span>}
      </div>
    </form>
  );
}
