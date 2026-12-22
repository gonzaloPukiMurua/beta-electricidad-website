"use client";

// Sesión y precios del visitante logueado. El catálogo se sirve cacheado e
// igual para todos; los precios de un cliente aprobado se piden acá, en el
// navegador, a precios_web() (que no devuelve nada a quien no esté aprobado).
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase/client";
import type { Precios } from "@/lib/presupuesto";

export type EstadoSesion = "cargando" | "anonimo" | "sin-perfil" | "pendiente" | "rechazado" | "aprobado";

type Datos = { estado: EstadoSesion; email: string | null; precios: Precios };
type Sesion = Datos & { recargar: () => void };

const INICIAL: Datos = { estado: "cargando", email: null, precios: {} };
const Contexto = createContext<Sesion>({ ...INICIAL, recargar: () => {} });

export function useSesion(): Sesion {
  return useContext(Contexto);
}

async function cargarPrecios(): Promise<Precios> {
  const supabase = supabaseNavegador();
  const precios: Precios = {};
  const pagina = 1000;
  for (let desde = 0; ; desde += pagina) {
    const { data, error } = await supabase.rpc("precios_web").range(desde, desde + pagina - 1);
    if (error) throw error;
    const lote = (data ?? []) as { codigo: number; precio: number }[];
    for (const x of lote) if (Number(x.precio) > 0) precios[x.codigo] = Number(x.precio);
    if (lote.length < pagina) return precios;
  }
}

export function ProveedorSesion({ children }: { children: React.ReactNode }) {
  const [datos, setDatos] = useState<Datos>(INICIAL);
  const pedido = useRef(0);     // descarta respuestas viejas si hay dos cargas seguidas
  const usuario = useRef<string | null | undefined>(undefined);

  const actualizar = useCallback(async () => {
    const supabase = supabaseNavegador();
    const n = ++pedido.current;
    const { data: { user } } = await supabase.auth.getUser();
    usuario.current = user?.id ?? null;
    if (!user) {
      if (n === pedido.current) setDatos({ estado: "anonimo", email: null, precios: {} });
      return;
    }
    const { data: perfil } = await supabase.from("clientes_web").select("estado").eq("user_id", user.id).maybeSingle();
    const estado = (perfil?.estado ?? "sin-perfil") as EstadoSesion;
    let precios: Precios = {};
    if (estado === "aprobado") {
      try {
        precios = await cargarPrecios();
      } catch {
        precios = {}; // sin precios: la web sigue funcionando como lista para cotizar
      }
    }
    if (n === pedido.current) setDatos({ estado, email: user.email ?? null, precios });
  }, []);

  useEffect(() => {
    // La carga inicial es asíncrona: el estado se fija cuando responde Supabase.
    actualizar();
    const { data: { subscription } } = supabaseNavegador().auth.onAuthStateChange((_evento, s) => {
      // Solo si cambió el usuario (entrar o salir); no en cada renovación del token.
      const id = s?.user.id ?? null;
      if (usuario.current !== undefined && id !== usuario.current) actualizar();
    });
    return () => subscription.unsubscribe();
  }, [actualizar]);

  return <Contexto.Provider value={{ ...datos, recargar: actualizar }}>{children}</Contexto.Provider>;
}
