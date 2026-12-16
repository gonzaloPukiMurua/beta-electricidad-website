import type { Metadata } from "next";
import { categorias, obtenerCatalogo } from "@/lib/catalogo";
import { Franja, Hero } from "@/components/home/Hero";
import { Rubros } from "@/components/home/Rubros";
import { Cables } from "@/components/home/Cables";
import { ComoPedir, ParaQuien } from "@/components/home/ComoPedir";
import { Destacados, Historia, Marcas, Visitanos } from "@/components/home/Confianza";

export const metadata: Metadata = {
  title: { absolute: "Beta Electricidad · Materiales eléctricos en La Falda, Punilla" },
  description: "Materiales eléctricos e iluminación para obras desde 1992. Cables a medida, protecciones, canalización, llaves y LED. Pedí tu cotización por WhatsApp. 9 de Julio 433, La Falda.",
  alternates: { canonical: "/" },
};

// Hilo: qué es → lo tienen → cómo pido → por qué ustedes → dónde están.
export default async function HomePage() {
  const catalogo = await obtenerCatalogo();
  const rubros = categorias(catalogo).filter((c) => c.nombre !== "Otros");
  // Se marcan en la planilla ("Destacado"). Con menos de 4 el bloque no se muestra.
  const destacados = catalogo.filter((p) => p.destacado).slice(0, 8);
  const hay = destacados.length >= 4 ? 1 : 0;

  return (
    <main>
      <Hero categorias={rubros.map((c) => c.nombre)} />
      <Franja />
      <Rubros n={1} categorias={rubros} />
      <Cables n={2} />
      <ComoPedir n={3} />
      <ParaQuien n={4} />
      {hay === 1 && <Destacados n={5} productos={destacados} />}
      <Marcas n={5 + hay} catalogo={catalogo} />
      <Historia n={6 + hay} />
      <Visitanos n={7 + hay} />
    </main>
  );
}
