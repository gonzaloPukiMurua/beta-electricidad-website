"use client";

import { useRouter } from "next/navigation";
import { agregar } from "@/lib/presupuesto";
import { slugProducto } from "@/lib/catalogo";
import type { Renglon } from "@/lib/presupuestos/tipos";

// Carga los productos de un presupuesto anterior en la lista (se suman a lo que haya).
export function BotonRepetir({ items }: { items: Renglon[] }) {
  const router = useRouter();
  return (
    <button type="button"
      onClick={() => {
        for (const r of items) {
          agregar({
            codigo: r.codigo, nombre: r.nombre, slug: slugProducto(r),
            bulto: r.bulto && r.bulto_cantidad ? { nombre: r.bulto, cantidad: Number(r.bulto_cantidad), unidad: r.unidad } : undefined,
          }, r.cant);
        }
        router.push("/presupuesto");
      }}
      className="rounded-lg border border-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary)]/5">
      Repetir este pedido
    </button>
  );
}
