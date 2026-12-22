import { formatoPrecio, LEYENDA_PRECIO, type Bulto } from "@/lib/catalogo";

// Precio por unidad del ERP; con bulto se muestra el del bulto entero
// (no se fracciona) y, debajo, el de la unidad.
export function Precio({ precio, bulto, grande }: { precio: number; bulto?: Bulto | null; grande?: boolean }) {
  const principal = bulto ? precio * bulto.cantidad : precio;
  if (!grande) {
    return (
      <span className="text-base font-bold text-[var(--on-surface)]">
        {formatoPrecio(principal)}
        {bulto && <span className="text-xs font-normal text-[var(--on-surface-variant)]"> el {bulto.nombre}</span>}
      </span>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-3xl font-bold text-[var(--on-surface)]">
        {formatoPrecio(principal)}
        {bulto && <span className="text-base font-normal text-[var(--on-surface-variant)]"> el {bulto.nombre}</span>}
      </span>
      {bulto && (
        <span className="text-sm text-[var(--on-surface-variant)]">
          {formatoPrecio(precio)} por {bulto.unidad}
        </span>
      )}
      <span className="text-xs text-[var(--on-surface-variant)]">{LEYENDA_PRECIO}</span>
    </div>
  );
}
