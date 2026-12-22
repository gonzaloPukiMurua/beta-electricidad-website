"use server";

import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/server";

export type ResultadoPerfil = { ok: boolean; mensaje: string; estado?: string };

const texto = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

// Alta o edición del perfil. La validación final y el estado los decide la
// base (registrar_cliente); acá solo se filtra lo obvio para dar un buen mensaje.
export async function guardarPerfil(_previo: ResultadoPerfil | null, f: FormData): Promise<ResultadoPerfil> {
  const nombre = texto(f, "nombre", 80);
  const whatsapp = texto(f, "whatsapp", 30);
  const localidad = texto(f, "localidad", 60);
  const digitos = whatsapp.replace(/\D/g, "").length;
  if (nombre.length < 2 || localidad.length < 2 || digitos < 8 || digitos > 15) {
    return { ok: false, mensaje: "Completá nombre, WhatsApp (con característica) y localidad." };
  }

  const supabase = await supabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar?next=/cuenta");

  const { data, error } = await supabase.rpc("registrar_cliente", {
    p_nombre: nombre, p_whatsapp: whatsapp, p_localidad: localidad,
    p_cuit: texto(f, "cuit", 20) || null, p_matricula: texto(f, "matricula", 40) || null,
  });
  if (error) return { ok: false, mensaje: "No pudimos guardar tus datos. Revisalos y probá de nuevo." };
  return { ok: true, mensaje: "Datos guardados.", estado: String(data) };
}

export async function salir() {
  const supabase = await supabaseServidor();
  await supabase.auth.signOut();
  redirect("/");
}
