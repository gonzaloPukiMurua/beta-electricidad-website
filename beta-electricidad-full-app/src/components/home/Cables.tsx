import Link from "next/link";
import { ANCHO, BOTON, Encabezado } from "./Bloque";

// Cortes transversales: vaina y conductores con sus colores de aislación.
const CORTES: { nombre: string; vaina: boolean; hilos: string[] }[] = [
  { nombre: "Unipolar", vaina: false, hilos: ["#4aa3d8"] },
  { nombre: "Bipolar", vaina: true, hilos: ["#7a4a2b", "#4aa3d8"] },
  { nombre: "Tripolar", vaina: true, hilos: ["#7a4a2b", "#4aa3d8", "#3f9a4b"] },
  { nombre: "Tetrapolar", vaina: true, hilos: ["#7a4a2b", "#15161a", "#b02d2a", "#4aa3d8"] },
];
// Radio de cada conductor y distancia al centro, según cuántos son.
const MEDIDAS: Record<number, [number, number]> = { 1: [30, 0], 2: [19, 20], 3: [18, 22], 4: [16, 24] };

function Corte({ vaina, hilos }: { vaina: boolean; hilos: string[] }) {
  const [r, d] = MEDIDAS[hilos.length];
  return (
    <svg viewBox="0 0 100 100" className="h-auto w-full" aria-hidden="true">
      {vaina && <><circle cx="50" cy="50" r="48" fill="#2b2d33" /><circle cx="50" cy="50" r="42" fill="#8f939e" /></>}
      {hilos.map((color, i) => {
        const a = (2 * Math.PI * i) / hilos.length - (hilos.length === 4 ? Math.PI / 4 : hilos.length === 2 ? Math.PI : Math.PI / 2);
        const x = 50 + d * Math.cos(a), y = 50 + d * Math.sin(a);
        return (
          <g key={color}>
            <circle cx={x.toFixed(2)} cy={y.toFixed(2)} r={r} fill={color} />
            <circle cx={x.toFixed(2)} cy={y.toFixed(2)} r={r * 0.7} fill="#8a4b22" />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => {
              const b = (Math.PI / 3) * k, q = k === 6 ? 0 : r * 0.45;
              return <circle key={k} cx={(x + q * Math.cos(b)).toFixed(2)} cy={(y + q * Math.sin(b)).toFixed(2)} r={(r * 0.22).toFixed(2)} fill="#d98a4e" />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

export function Cables({ n }: { n: number }) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className={`${ANCHO} grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div className="min-w-0">
          <Encabezado n={n} rotulo="Cables" titulo="Cable directo de fábrica, cortado a la medida de tu obra.">
            <p>
              Unipolares, TPR, subterráneos y tipo taller de <strong className="text-[var(--on-surface)]">Upercab</strong> y <strong className="text-[var(--on-surface)]">MH</strong>, que compramos directo a fábrica. Llevás los metros que necesitás.
            </p>
          </Encabezado>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/catalogo?categoria=Cables" className={BOTON.primario}>Ver cables</Link>
            <Link href="/presupuesto" className={BOTON.linea}>Pedí tu cotización</Link>
          </div>
        </div>
        <ul aria-label="Tipos de cable" className="grid grid-cols-4 items-end gap-3 sm:gap-6 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-8 lg:px-12">
          {CORTES.map((c) => (
            <li key={c.nombre} className="min-w-0 text-center">
              <Corte vaina={c.vaina} hilos={c.hilos} />
              <span className="mt-2 block text-xs text-[var(--on-surface-variant)] sm:text-sm">{c.nombre}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
