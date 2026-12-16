export const WA_NUMBER = "5493548575510";
export const EMAIL_CONTACTO = "betaelectricidad2020@gmail.com";
export const WA_MESSAGE = encodeURIComponent("Hola, quisiera hacer una consulta sobre materiales eléctricos.");

export function enlaceWhatsApp(texto: string): string {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(texto)}`;
}
