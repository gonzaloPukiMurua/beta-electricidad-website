// Datos del local, confirmados por el negocio (2026-12). Única fuente para
// la portada, el pie y los datos estructurados.
export const NEGOCIO = {
  direccion: "9 de Julio 433",
  localidad: "La Falda",
  telefonoFijo: "(03548) 423852",
  telefonoFijoHref: "tel:+543548423852",
  telefonoFijoE164: "+543548423852",
  whatsapp: "+54 9 3548 57-5510",
  lat: -31.0900562,
  lng: -64.4823725,
  fichaGoogle: "https://maps.google.com/?cid=3373251567665309492",
  // Mapa incrustado de la ficha (muestra el nombre del local); no necesita clave.
  mapa: "https://www.google.com/maps/embed?origin=mfe&pb=!1m4!3m2!1m1!4s3373251567665309492!6i17!3m1!1ses!5m1!1ses",
} as const;

export const COMO_LLEGAR = `https://www.google.com/maps/dir/?api=1&destination=${NEGOCIO.lat},${NEGOCIO.lng}`;

// Abrió el 17/03/1992: los años se calculan para no actualizarlos a mano.
export function aniosDeTrayectoria(hoy = new Date()): number {
  const cumplio = hoy.getMonth() > 2 || (hoy.getMonth() === 2 && hoy.getDate() >= 17);
  return hoy.getFullYear() - 1992 - (cumplio ? 0 : 1);
}
