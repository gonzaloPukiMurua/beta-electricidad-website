import "server-only";

// Emails del presupuesto cerrado: uno al cliente y otro al negocio.
// Se mandan con Resend (API REST, sin SDK). Variables solo del servidor:
//   RESEND_API_KEY      clave de Resend (nunca NEXT_PUBLIC_)
//   EMAIL_REMITENTE     p. ej. "Beta Electricidad <presupuestos@betaelectricidad.com.ar>"
//   EMAIL_PRESUPUESTOS  casilla del negocio que recibe los presupuestos
import { formatoPrecio, LEYENDA_PRECIO } from "@/lib/catalogo";
import { NEGOCIO } from "@/lib/constants/negocio";
import { EMAIL_CONTACTO } from "@/lib/constants/whatsApp";
import { PROMESA_PRESUPUESTO, type PresupuestoWeb, type Renglon } from "./tipos";

export type Cliente = { email: string; nombre: string; whatsapp: string; localidad: string; cuit: string | null; matricula: string | null };

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function cantidad(r: Renglon): string {
  const erp = `${r.cant_erp.toLocaleString("es-AR")} ${r.unidad}`;
  return r.bulto ? `${erp} (${r.cant} ${r.bulto}${r.cant === 1 ? "" : /[aeiou]$/.test(r.bulto) ? "s" : "es"})` : erp;
}

function tabla(p: PresupuestoWeb): string {
  const filas = p.items.map((r) => `
    <tr>
      <td style="padding:6px 8px;border-bottom:1px solid #e3e5ec;font-family:monospace">${r.codigo}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e3e5ec">${esc(r.nombre)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e3e5ec;white-space:nowrap">${esc(cantidad(r))}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e3e5ec;text-align:right;white-space:nowrap">${r.precio ? formatoPrecio(r.precio) : "a confirmar"}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e3e5ec;text-align:right;white-space:nowrap">${r.subtotal ? formatoPrecio(r.subtotal) : "-"}</td>
    </tr>`).join("");
  const total = p.total
    ? `<tr><td colspan="4" style="padding:8px;text-align:right;font-weight:bold">Total en un pago</td><td style="padding:8px;text-align:right;font-weight:bold;white-space:nowrap">${formatoPrecio(p.total)}</td></tr>`
    : `<tr><td colspan="5" style="padding:8px;text-align:right">Hay productos con precio a confirmar: el total va en el presupuesto formal.</td></tr>`;
  return `
    <table style="border-collapse:collapse;width:100%;font-size:14px">
      <thead><tr style="background:#f3f4f8;text-align:left">
        <th style="padding:6px 8px">Cód.</th><th style="padding:6px 8px">Producto</th><th style="padding:6px 8px">Cantidad</th>
        <th style="padding:6px 8px;text-align:right">Precio</th><th style="padding:6px 8px;text-align:right">Subtotal</th>
      </tr></thead>
      <tbody>${filas}${total}</tbody>
    </table>`;
}

function marco(titulo: string, cuerpo: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f3f4f8">
    <div style="max-width:720px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#1a1c22">
      <div style="background:#00216c;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0;font-size:18px;font-weight:bold">Beta Electricidad</div>
      <div style="background:#fff;padding:20px;border-radius:0 0 8px 8px">
        <h1 style="font-size:20px;margin:0 0 12px">${titulo}</h1>
        ${cuerpo}
      </div>
      <p style="font-size:12px;color:#5c5f6a;margin-top:12px">${esc(NEGOCIO.direccion)}, ${esc(NEGOCIO.localidad)} · WhatsApp ${esc(NEGOCIO.whatsapp)} · ${esc(NEGOCIO.telefonoFijo)}</p>
    </div></body></html>`;
}

// Texto plano para cargar en el ERP (mismo formato que la lista por WhatsApp).
function textoErp(p: PresupuestoWeb): string {
  return p.items.map((r) => `${cantidad(r)} x [${r.codigo}] ${r.nombre}`).join("\n");
}

async function enviar(para: string, asunto: string, html: string, responderA: string): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY;
  const de = process.env.EMAIL_REMITENTE;
  if (!clave || !de) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: de, to: [para], subject: asunto, html, reply_to: responderA }),
      cache: "no-store",
    });
    return r.ok;
  } catch {
    return false;
  }
}

export async function emailsPresupuesto(p: PresupuestoWeb, c: Cliente): Promise<{ cliente: boolean; negocio: boolean }> {
  const negocio = process.env.EMAIL_PRESUPUESTOS || EMAIL_CONTACTO;
  const numero = `N° ${p.id}`;

  const alCliente = marco(`Recibimos tu presupuesto web ${numero}`, `
    <p>Hola ${esc(c.nombre)}, este es el detalle de lo que nos pediste. ${esc(PROMESA_PRESUPUESTO)}</p>
    ${tabla(p)}
    ${p.notas ? `<p><strong>Tus notas:</strong> ${esc(p.notas)}</p>` : ""}
    <p style="font-size:12px;color:#5c5f6a">${esc(LEYENDA_PRECIO)} Precios de la web al ${new Date(p.creado_en).toLocaleString("es-AR", { timeZone: "America/Argentina/Cordoba" })}; los confirmamos en el presupuesto formal.</p>`);

  const alNegocio = marco(`Presupuesto web ${numero} - ${esc(c.nombre)}`, `
    <p><strong>${esc(c.nombre)}</strong> · ${esc(c.localidad)}<br>
    WhatsApp: <a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ""))}">${esc(c.whatsapp)}</a> · Email: ${esc(c.email)}
    ${c.cuit ? `<br>CUIT: ${esc(c.cuit)}` : ""}${c.matricula ? ` · Matrícula: ${esc(c.matricula)}` : ""}</p>
    ${tabla(p)}
    ${p.notas ? `<p><strong>Notas del cliente:</strong> ${esc(p.notas)}</p>` : ""}
    <p><strong>Para cargar en el ERP:</strong></p>
    <pre style="background:#f3f4f8;padding:12px;border-radius:6px;font-size:13px;white-space:pre-wrap">${esc(textoErp(p))}</pre>`);

  const [aCliente, aNegocio] = await Promise.all([
    enviar(c.email, `Beta Electricidad - Presupuesto web ${numero}`, alCliente, negocio),
    enviar(negocio, `Presupuesto web ${numero} - ${c.nombre} (${c.localidad})`, alNegocio, c.email),
  ]);
  return { cliente: aCliente, negocio: aNegocio };
}
