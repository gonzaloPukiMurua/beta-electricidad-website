"use client";

import Link from "next/link";
import { useSesion } from "./Sesion";

// "Ingresar" o "Mi cuenta" en el menú. Mientras carga la sesión no muestra nada.
export function AccesoCuenta({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { estado } = useSesion();
  if (estado === "cargando") return null;
  const logueado = estado !== "anonimo";
  return (
    <Link href={logueado ? "/cuenta" : "/ingresar"} onClick={onClick} className={className}>
      {logueado ? "Mi cuenta" : "Ingresar"}
    </Link>
  );
}
