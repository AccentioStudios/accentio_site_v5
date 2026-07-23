import { notFound } from "next/navigation";
import { isLang } from "@/bootstrap/i18n/locale";
import { getHome } from "../home/controllers/home.controller";
import { StoryboardShell } from "../home/view/client/storyboard-shell.client";
import { S1Cabina } from "../home/view/server/sections/s1-cabina.section";
import { S2PlanetaDelante } from "../home/view/server/sections/s2-planeta-delante.section";
import { S3PlanetaDetras } from "../home/view/server/sections/s3-planeta-detras.section";
import { S4Cinturon } from "../home/view/server/sections/s4-cinturon.section";
import { S5Claridad } from "../home/view/server/sections/s5-claridad.section";
import { S6Problema } from "../home/view/server/sections/s6-problema.section";
import { S7Servicios } from "../home/view/server/sections/s7-servicios.section";
import { S8Productos } from "../home/view/server/sections/s8-productos.section";
import { S9Proyectos } from "../home/view/server/sections/s9-proyectos.section";
import { S10Numeros } from "../home/view/server/sections/s10-numeros.section";
import { S11Clientes } from "../home/view/server/sections/s11-clientes.section";
import { S12Contacto } from "../home/view/server/sections/s12-contacto.section";

/**
 * Home route ("/es" | "/en" | "/pt") — the "El viaje de crear" storyboard.
 * Server Component: resolves the localized content via the controller (SSR),
 * then renders the slides inside the interactive client shell.
 */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLang(locale)) notFound();

  const c = await getHome(locale);
  const t = c.copy;

  return (
    <StoryboardShell nav={c.nav} dotLabels={c.dotLabels} lang={locale} scrollHint={t.hero.scrollHint}>
      <S1Cabina copy={t.hero} />
      <S2PlanetaDelante copy={t.planetFront} />
      <S3PlanetaDetras copy={t.planetBehind} />
      <S4Cinturon copy={t.belt} />
      <S5Claridad copy={t.clarity} />
      <S6Problema copy={t.problem} />
      <S7Servicios services={c.services} copy={t.services} />
      <S8Productos products={c.products} copy={t.products} />
      <S9Proyectos projects={c.projects} copy={t.projects} />
      <S10Numeros stats={c.stats} copy={t.numbers} />
      <S11Clientes testimonial={c.testimonial} clientCount={c.clientCount} copy={t.clients} />
      <S12Contacto
        budgetOptions={c.budgetOptions}
        footerColumns={c.footerColumns}
        contact={c.contact}
        copyright={c.copyright}
        copy={t.contact}
        privacyHref={`/${locale}/company/privacy`}
      />
    </StoryboardShell>
  );
}
