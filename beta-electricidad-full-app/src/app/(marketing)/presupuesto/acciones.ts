"use server";

import { supabaseServidor } from "@/lib/supabase/server";
import { emailsPresupuesto, type Cliente } from "@/lib/presupuestos/email";
import type { PresupuestoWeb } from "@/lib/presupuestos/tipos";

export type ResultadoCierre =
  | { ok: true; presupuesto: PresupuestoWeb; emails: { cliente: boolean; negocio: boolean } }
  | { ok: false; mensaje: string; ingresar?: boolean };

// Cierra la lista como presupuesto: la base valida al cliente, pone nombres y
// precios y le asigna número; después salen los dos emails. Del navegador
// solo se toman códigos y cantidades.
export async function cerrarPresupuesto(
  items: { codigo: number; cant: number }[],
  notas: string,
): Promise<ResultadoCierre> {
  const limpios = (Array.isArray(items) ? items : [])
    .slice(0, 100)
    .map((x) => ({ codigo: Math.trunc(Number(x?.codigo)), cant: Math.trunc(Number(x?.cant)) }))
    .filter((x) => x.codigo > 0 && x.cant > 0);
  if (!limpios.length) return { ok: false, mensaje: "La lista está vacía." };

  const supabase = await supabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, mensaje: "Tu sesión venció. Ingresá de nuevo para cerrar el presupuesto.", ingresar: true };

  const { data: perfil } = await supabase
    .from("clientes_web")
    .select("email, nombre, whatsapp, localidad, cuit, matricula, estado")
    .eq("user_id", user.id)
    .maybeSingle<Cliente & { estado: string }>();
  if (perfil?.estado !== "aprobado") {
    return { ok: false, mensaje: "Tu cuenta todavía no está habilitada. Podés mandar la lista por WhatsApp." };
  }

  const { data, error } = await supabase.rpc("cerrar_presupuesto", {
    p_items: limpios,
    p_notas: String(notas ?? "").slice(0, 500),
  });
  if (error || !data) {
    return { ok: false, mensaje: "No pudimos cerrar el presupuesto. Probá de nuevo o mandá la lista por WhatsApp." };
  }

  const presupuesto = data as PresupuestoWeb;
  const emails = await emailsPresupuesto(presupuesto, perfil);
  return { ok: true, presupuesto, emails };
}
