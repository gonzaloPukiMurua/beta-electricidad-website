"use client";

import Link from "next/link";
import { useLista } from "@/lib/presupuesto";
import { BOTON } from "./Bloque";

// Sin productos invita a empezar; con productos lleva a la lista.
export function BotonMiLista() {
  const n = useLista().length;
  return n === 0
    ? <Link href="/catalogo" className={BOTON.primario}>Empezar mi lista</Link>
    : <Link href="/presupuesto" className={BOTON.primario}>Ver mi lista ({n})</Link>;
}
