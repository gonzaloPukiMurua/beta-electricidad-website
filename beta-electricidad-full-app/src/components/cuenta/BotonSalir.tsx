"use client";

import { supabaseNavegador } from "@/lib/supabase/client";
import { salir } from "@/app/(marketing)/cuenta/acciones";

// Cierra la sesión en el navegador (para que el resto de la web se entere) y en el servidor.
export function BotonSalir() {
  return (
    <button type="button"
      onClick={async () => { await supabaseNavegador().auth.signOut(); await salir(); }}
      className="shrink-0 rounded-lg border border-[var(--outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--on-surface-variant)] hover:bg-[#f3f4f8]">
      Salir
    </button>
  );
}
