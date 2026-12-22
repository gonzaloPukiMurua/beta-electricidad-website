"use client";

import { useSesion } from "@/components/cuenta/Sesion";
import type { Bulto } from "@/lib/catalogo";
import { Precio } from "./Precio";

// Precio público (si el interruptor está encendido) o, si no, el del cliente
// aprobado logueado. Sin ninguno de los dos no muestra nada.
export function PrecioProducto({ codigo, publico, bulto, grande }: {
  codigo: number; publico: number | null; bulto?: Bulto | null; grande?: boolean;
}) {
  const { precios } = useSesion();
  const precio = publico ?? precios[codigo] ?? null;
  return precio ? <Precio precio={precio} bulto={bulto} grande={grande} /> : null;
}
