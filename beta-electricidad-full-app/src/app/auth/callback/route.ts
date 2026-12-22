import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";

// Vuelta del login con Google o del link por email: cambia el código por la
// sesión (queda en cookies) y manda a donde estaba el visitante.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const codigo = url.searchParams.get("code");
  const destino = destinoSeguro(url.searchParams.get("next"));

  if (codigo) {
    const supabase = await supabaseServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL(destino, url.origin));
  }
  return NextResponse.redirect(new URL("/ingresar?error=1", url.origin));
}

// Solo rutas propias: evita usar el login para redirigir a otro sitio.
function destinoSeguro(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/cuenta";
}
