"use client";

// Cliente de Supabase para el navegador: solo la clave pública. La sesión
// queda en cookies (las lee también el servidor en /cuenta y al cerrar un
// presupuesto). Los precios para clientes aprobados salen de precios_web().
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function supabaseNavegador(): SupabaseClient {
  if (!cliente) {
    cliente = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return cliente;
}
