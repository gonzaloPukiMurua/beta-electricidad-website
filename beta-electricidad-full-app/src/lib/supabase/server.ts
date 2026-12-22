import "server-only";

// Cliente de Supabase para el servidor con la sesión del visitante (cookies).
// Solo la clave pública: todo pasa por RLS y por las funciones de la base.
// Usarlo vuelve dinámica la página: no usar en el catálogo (va cacheado).
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function supabaseServidor() {
  const almacen = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            for (const { name, value, options } of lista) almacen.set(name, value, options);
          } catch {
            // En un Server Component no se pueden escribir cookies; la sesión
            // se renueva en el navegador o en la próxima Server Function.
          }
        },
      },
    },
  );
}
