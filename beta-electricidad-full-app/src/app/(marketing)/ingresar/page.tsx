import type { Metadata } from "next";
import { Ingresar } from "@/components/cuenta/Ingresar";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Ingresá a tu cuenta de Beta Electricidad para ver precios y cerrar presupuestos.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function IngresarPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const destino = next && next.startsWith("/") && !next.startsWith("//") ? next : "/cuenta";
  return (
    <main className="mx-auto max-w-[480px] px-4 pb-28 pt-28">
      <h1 className="text-3xl font-bold text-[var(--primary)]">Ingresar</h1>
      <p className="mt-2 text-sm text-[var(--on-surface-variant)]">
        Para electricistas e instaladores: con tu cuenta ves los precios, armás la lista y cerrás el presupuesto.
        Te llega por email y te respondemos con la confirmación de stock y precio.
      </p>
      {error && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800" role="alert">
          No pudimos completar el ingreso. Probá de nuevo; si el link del email ya se usó o venció, pedí otro.
        </p>
      )}
      <Ingresar destino={destino} />
    </main>
  );
}
