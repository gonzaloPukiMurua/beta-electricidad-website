import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/server";
import { FormPerfil, type Perfil } from "@/components/cuenta/FormPerfil";
import { BotonSalir } from "@/components/cuenta/BotonSalir";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false, follow: false } };

const ESTADOS: Record<string, { titulo: string; texto: string; clase: string }> = {
  aprobado: {
    titulo: "Cuenta habilitada",
    texto: "Ya ves los precios en el catálogo. Armá tu lista y cerrá el presupuesto desde “Mi lista”.",
    clase: "bg-emerald-50 text-emerald-800",
  },
  pendiente: {
    titulo: "Cuenta en revisión",
    texto: "Recibimos tus datos. Te avisamos cuando esté habilitada; mientras tanto podés armar tu lista y pedir cotización por WhatsApp.",
    clase: "bg-amber-50 text-amber-800",
  },
  rechazado: {
    titulo: "Cuenta no habilitada",
    texto: "Por ahora los precios en la web son para electricistas e instaladores. Podés pedir cotización por WhatsApp como siempre.",
    clase: "bg-[#f3f4f8] text-[var(--on-surface-variant)]",
  },
};

export default async function CuentaPage() {
  const supabase = await supabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar?next=/cuenta");

  const { data: perfil } = await supabase
    .from("clientes_web")
    .select("nombre, whatsapp, localidad, cuit, matricula, estado")
    .eq("user_id", user.id)
    .maybeSingle<Perfil & { estado: string }>();
  const estado = perfil ? ESTADOS[perfil.estado] : null;

  return (
    <main className="mx-auto max-w-[640px] px-4 pb-28 pt-28">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--primary)]">Mi cuenta</h1>
          <p className="mt-1 break-all text-sm text-[var(--on-surface-variant)]">{user.email}</p>
        </div>
        <BotonSalir />
      </div>

      {estado ? (
        <div className={`mt-6 rounded-xl p-4 text-sm ${estado.clase}`} role="status">
          <p className="font-semibold">{estado.titulo}</p>
          <p className="mt-1">{estado.texto}</p>
          {perfil?.estado === "aprobado" && (
            <span className="mt-2 flex gap-4">
              <Link href="/catalogo" className="font-semibold underline">Ir al catálogo</Link>
              <Link href="/cuenta/presupuestos" className="font-semibold underline">Mis presupuestos</Link>
            </span>
          )}
        </div>
      ) : (
        <p className="mt-6 text-sm text-[var(--on-surface-variant)]">
          Completá tus datos para terminar el registro. Los usamos solo para responderte los presupuestos.
        </p>
      )}

      <FormPerfil perfil={perfil ?? null} />
    </main>
  );
}
