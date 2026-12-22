"use client";

import { useState } from "react";
import { supabaseNavegador } from "@/lib/supabase/client";

// Sin contraseñas: Google o un link de un solo uso por email.
export function Ingresar({ destino }: { destino: string }) {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "enviado" | "error">("");
  const vuelta = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(destino)}`;

  async function conGoogle() {
    const { error } = await supabaseNavegador().auth.signInWithOAuth({ provider: "google", options: { redirectTo: vuelta() } });
    if (error) setEstado("error");
  }

  async function conEmail(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const { error } = await supabaseNavegador().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: vuelta() },
    });
    setEstado(error ? "error" : "enviado");
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <button type="button" onClick={conGoogle}
        className="flex h-12 items-center justify-center gap-3 rounded-lg border border-[var(--outline-variant)] bg-white text-sm font-semibold text-[var(--on-surface)] hover:bg-[#f3f4f8]">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Ingresar con Google
      </button>

      <div className="flex items-center gap-3 text-xs text-[var(--on-surface-variant)]">
        <span className="h-px flex-1 bg-[var(--outline-variant)]" /> o con tu email <span className="h-px flex-1 bg-[var(--outline-variant)]" />
      </div>

      {estado === "enviado" ? (
        <p className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
          Te mandamos un link a <strong>{email}</strong>. Abrilo desde este mismo dispositivo para entrar. Si no lo ves, mirá en spam.
        </p>
      ) : (
        <form onSubmit={conEmail} className="flex flex-col gap-3">
          <input type="email" required autoComplete="email" placeholder="tu@email.com" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 rounded-lg border border-[var(--outline-variant)] bg-white px-3 text-sm focus:border-[var(--primary)] focus:outline-none" />
          <button type="submit" disabled={estado === "enviando"}
            className="h-12 rounded-lg bg-[var(--primary)] text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
            {estado === "enviando" ? "Enviando…" : "Mandame el link para entrar"}
          </button>
        </form>
      )}
      {estado === "error" && (
        <p className="text-sm text-[var(--secondary)]" role="alert">No se pudo iniciar el ingreso. Probá de nuevo en unos minutos.</p>
      )}
    </div>
  );
}
