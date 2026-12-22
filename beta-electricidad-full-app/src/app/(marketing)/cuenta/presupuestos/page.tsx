import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/server";
import { formatoPrecio } from "@/lib/catalogo";
import type { PresupuestoWeb } from "@/lib/presupuestos/tipos";
import { BotonRepetir } from "@/components/cuenta/BotonRepetir";

export const metadata: Metadata = { title: "Mis presupuestos", robots: { index: false, follow: false } };

const ESTADO: Record<PresupuestoWeb["estado"], string> = {
  enviado: "Enviado", respondido: "Respondido", vendido: "Comprado", perdido: "Cerrado",
};

export default async function MisPresupuestosPage() {
  const supabase = await supabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar?next=/cuenta/presupuestos");

  const { data } = await supabase
    .from("presupuestos_web")
    .select("id, items, total, notas, estado, creado_en")
    .eq("user_id", user.id)
    .order("creado_en", { ascending: false })
    .limit(50);
  const presupuestos = (data ?? []) as PresupuestoWeb[];

  return (
    <main className="mx-auto max-w-[900px] px-4 pb-28 pt-28 md:px-10">
      <nav aria-label="Ruta" className="mb-2 text-xs text-[var(--on-surface-variant)]">
        <Link href="/cuenta" className="hover:text-[var(--primary)]">Mi cuenta</Link> / Mis presupuestos
      </nav>
      <h1 className="text-3xl font-bold text-[var(--primary)]">Mis presupuestos</h1>

      {presupuestos.length === 0 ? (
        <p className="mt-6 text-sm text-[var(--on-surface-variant)]">
          Todavía no cerraste ninguno. Armá tu lista en el <Link href="/catalogo" className="font-semibold text-[var(--primary)] underline">catálogo</Link> y cerrala desde “Mi lista”.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {presupuestos.map((p) => (
            <li key={p.id} className="rounded-xl border border-[var(--outline-variant)]/60 bg-white">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-4">
                  <span className="font-semibold text-[var(--on-surface)]">N° {p.id}</span>
                  <span className="text-sm text-[var(--on-surface-variant)]">
                    {new Date(p.creado_en).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Cordoba" })}
                  </span>
                  <span className="text-sm text-[var(--on-surface-variant)]">{p.items.length} productos</span>
                  {p.total ? <span className="text-sm font-semibold">{formatoPrecio(p.total)}</span> : null}
                  <span className="ml-auto rounded-full bg-[#f3f4f8] px-2.5 py-0.5 text-xs font-medium">{ESTADO[p.estado]}</span>
                </summary>
                <div className="border-t border-[var(--outline-variant)]/50 p-4">
                  <ul className="flex flex-col gap-1 text-sm">
                    {p.items.map((r) => (
                      <li key={r.codigo} className="flex gap-3">
                        <span className="shrink-0 tabular-nums text-[var(--on-surface-variant)]">
                          {r.bulto ? `${r.cant} ${r.bulto}` : `${r.cant_erp.toLocaleString("es-AR")} ${r.unidad}`}
                        </span>
                        <span className="min-w-0 flex-1 break-words">{r.nombre}</span>
                        <span className="shrink-0 tabular-nums">{r.subtotal ? formatoPrecio(r.subtotal) : "a confirmar"}</span>
                      </li>
                    ))}
                  </ul>
                  {p.notas && <p className="mt-3 text-sm text-[var(--on-surface-variant)]">Notas: {p.notas}</p>}
                  <p className="mt-3 text-xs text-[var(--on-surface-variant)]">Precios de la web al momento de cerrarlo; los vigentes pueden ser otros.</p>
                  <div className="mt-3"><BotonRepetir items={p.items} /></div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
