import { notFound } from "next/navigation";
import { isLang } from "@/bootstrap/i18n/locale";
import { getHome } from "../../home/controllers/home.controller";
import { getLatestPosts } from "../../home/controllers/blog.controller";
import { StoryboardShell } from "../../home/view/client/storyboard-shell.client";
import { S1Cabina } from "../../home/view/server/sections/s1-cabina.section";
import { S2PlanetaDelante } from "../../home/view/server/sections/s2-planeta-delante.section";
import { S3PlanetaDetras } from "../../home/view/server/sections/s3-planeta-detras.section";
import { S4Cinturon } from "../../home/view/server/sections/s4-cinturon.section";
import { S5Pregunta } from "../../home/view/server/sections/s5-pregunta.section";
import { S6Metodo } from "../../home/view/server/sections/s6-metodo.section";
import { S7Investigacion } from "../../home/view/server/sections/s7-investigacion.section";
import { S8Labs } from "../../home/view/server/sections/s8-labs.section";
import { S9Proyectos } from "../../home/view/server/sections/s9-proyectos.section";
import { S10Testimonio } from "../../home/view/server/sections/s10-testimonio.section";
import { S11Equipo } from "../../home/view/server/sections/s11-equipo.section";
import { S12Blog } from "../../home/view/server/sections/s12-blog.section";
import { S13Contacto } from "../../home/view/server/sections/s13-contacto.section";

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
  const posts = await getLatestPosts(3, c.research.map((topic) => topic.href));

  return (
    <StoryboardShell nav={c.nav} dotLabels={c.dotLabels} lang={locale}>
      <S1Cabina logos={c.clientLogos} copy={t.hero} />
      <S2PlanetaDelante copy={t.planetFront} />
      <S3PlanetaDetras copy={t.planetBehind} />
      <S4Cinturon copy={t.belt} />
      <S5Pregunta copy={t.journey} />
      <S6Metodo steps={c.method} copy={t.method} />
      <S7Investigacion topics={c.research} copy={t.research} />
      <S8Labs products={c.labs} copy={t.labs} lang={locale} />
      <S9Proyectos projects={c.projects} copy={t.projects} />
      <S10Testimonio testimonial={c.testimonial} />
      <S11Equipo team={c.team} copy={t.team} />
      <S12Blog posts={posts} blogUrl={c.blogUrl} copy={t.blog} />
      <S13Contacto
        topics={c.topics}
        products={c.labs.map((product) => product.name)}
        links={c.footerLinks}
        social={c.social}
        contact={c.contact}
        copyright={c.copyright}
        copy={t.contact}
        privacyHref={`/${locale}/company/privacy`}
      />
    </StoryboardShell>
  );
}
