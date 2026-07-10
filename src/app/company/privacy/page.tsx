import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Material } from "@/excelsior";

export const metadata: Metadata = {
  title: "Política de privacidad — Accentio Studios",
  description:
    "Cómo Accentio Studios recopila, utiliza, comparte y protege tu información personal.",
};

export const viewport: Viewport = { themeColor: "#0E0B1E" };

/**
 * /company/privacy — static legal page. Same URL as the current production site.
 * Server-rendered, no 3D / scroller: a calm, readable document built ON the
 * Excelsior design system (semantic dark tokens + a Crystal material surface).
 * Content is Accentio's own privacy policy (v1.0.0, 21 May 2023).
 */
export default function PrivacyPage() {
  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
        {/* top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-4)", marginBottom: "var(--space-10)" }}>
          <Link href="/" aria-label="Accentio Studios — inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/accentio_studios_blue.svg" alt="Accentio Studios" style={{ height: 24, width: "auto", display: "block" }} />
          </Link>
          <Link href="/" style={backLinkStyle}>← Volver al inicio</Link>
        </div>

        <Material kind="crystal" dp={2} style={surfaceStyle}>
          {/* title + meta */}
          <header style={{ marginBottom: "var(--space-10)", paddingBottom: "var(--space-6)", borderBottom: "1px solid var(--border)" }}>
            <div style={eyebrowStyle}>Legal</div>
            <h1 style={h1Style}>Política de privacidad</h1>
            <dl style={metaStyle}>
              <div style={metaRow}><dt style={metaKey}>Empresa</dt><dd style={metaVal}>Accentio Studios Tecnologia LTDA</dd></div>
              <div style={metaRow}><dt style={metaKey}>CNPJ</dt><dd style={metaVal}>45.024.263/0001-79</dd></div>
              <div style={metaRow}><dt style={metaKey}>Actualizado</dt><dd style={metaVal}>21 de mayo del 2023 · Versión 1.0.0</dd></div>
            </dl>
          </header>

          {/* intro */}
          <p style={pStyle}>
            En “Accentio Studios Tecnologia LTDA” (en adelante “Accentio Studios”,
            “Accentio” o “nosotros”), nos tomamos en serio tu privacidad y nos comprometemos a proteger
            tus datos personales.
          </p>
          <p style={pStyle}>
            Esta política de privacidad explica cómo recopilamos, utilizamos, compartimos y protegemos tu
            información personal cuando visitas nuestros sitios web bajo los dominios “accentiostudios.com”,
            “accentiostudios.com.br”, “accentio.dev” y cuando utilizas nuestros productos, herramientas,
            contenido o servicios (todos, incluyendo los sitios web, en adelante llamados como “servicios”,
            o “los servicios”).
          </p>

          {/* 1 */}
          <h2 style={h2Style}>1. Qué significa “Información personal”</h2>
          <p style={pStyle}>
            En esta Política, “Información personal” significa información o un conjunto de información que
            identifica o podría usarse para identificar a un individuo directa o indirectamente. Excepto como
            se describe en esta Política, <strong style={strong}>Accentio</strong> no dará, venderá, alquilará
            ni prestará ninguna Información personal a ningún tercero.
          </p>
          <p style={pStyle}>
            La Información personal no incluye “Datos de uso”, que definimos como información codificada o
            anonimizada o datos agregados que recopilamos sobre un grupo o categoría de servicios,
            características o usuarios que no contienen información de identificación personal. Los datos de uso
            nos ayudan a comprender las tendencias en el uso del Servicio para que podamos considerar mejor las
            nuevas funciones o adaptar el Servicio.
          </p>
          <p style={pStyle}>
            Además de recopilar y utilizar los Datos de uso nosotros mismos, podemos compartir los Datos de uso
            con terceros, incluidos nuestros clientes, socios y proveedores de servicios, para diversos fines,
            incluso para ayudarnos a comprender mejor las necesidades de nuestros clientes y mejorar el Servicio,
            así como para fines publicitarios y de marketing.
          </p>

          {/* 2 */}
          <h2 style={h2Style}>2. Qué información recopilamos y cómo recopilamos, usamos y compartimos tu información personal</h2>

          <h3 style={h3Style}>a. Información que recopilamos de ti</h3>
          <ul style={ulStyle}>
            <li style={liStyle}>Nombre completo</li>
            <li style={liStyle}>Dirección de correo electrónico</li>
            <li style={liStyle}>Número de teléfono</li>
            <li style={liStyle}>Dirección fiscal</li>
          </ul>
          <p style={pStyle}>
            Esta información la recopilamos directamente de ti a través de formularios o canales de comunicación
            como redes sociales, aplicaciones de mensajería, email o llamadas.
          </p>
          <p style={pStyle}>
            Utilizamos tu información personal para mantener un contacto continuo contigo, enviarte
            actualizaciones y novedades sobre nuestros productos y servicios, además de proporcionarte soporte
            técnico.
          </p>
          <p style={pStyle}>
            <strong style={strong}>Accentio</strong> nunca solicitará información de tarjetas de crédito a través
            de mensajes de texto, aplicaciones de mensajería, llamadas, correos electrónicos u otros medios que
            no sean una pasarela de pago acreditada, como Stripe o similares.
          </p>

          <h3 style={h3Style}>b. Información que podemos recibir y compartir con terceros</h3>
          <p style={pStyle}>
            Es posible que ahora, o en el futuro, recibamos información personal sobre ti desde terceros. Por
            ejemplo pasarelas de pago, chatbots, etc. Esta información podría incluir, entre otros, la
            identificación de usuario asociada a tu cuenta, tokens, nombre, email, bandera de tarjeta de crédito
            y cualquier información que hayas permitido hacer público con ese servicio de terceros.
          </p>
          <p style={pStyle}>
            Siempre es recomendable que revises, y si es necesario, ajustes tu configuración de privacidad en los
            sitios web y servicios de terceros antes de vincularlos o conectarlos a nuestros servicios. También es
            recomendable que revises sus políticas de privacidad.
          </p>
          <p style={pStyle}>
            <strong style={strong}>Accentio</strong> también puede compartir información personal con sus
            proveedores de servicios externos (como procesadores de tarjetas de crédito y socios de alojamiento)
            para proporcionar el hardware, el software, las redes, el almacenamiento y otros servicios necesarios
            que utilizamos para operar el Servicio y mantener una experiencia de usuario de calidad.
          </p>
          <p style={pStyle}>
            Todo esto lo haremos con tu consentimiento y no permitimos que nuestros proveedores de servicios
            utilicen la información personal que compartimos para sus fines de marketing.
          </p>

          {/* 3 */}
          <h2 style={h2Style}>3. Cookies y tecnologías de seguimiento</h2>
          <p style={pStyle}>
            Utilizamos cookies y tecnologías similares, como Google Analytics y Facebook Pixel, para recopilar
            información sobre cómo utilizas nuestros sitios web y mejorar tu experiencia de usuario.
          </p>

          {/* 4 */}
          <h2 style={h2Style}>4. Tus derechos de privacidad</h2>
          <p style={pStyle}>
            Tienes el derecho de acceder, corregir o eliminar tu información personal. Puedes contactarnos en{" "}
            <a href="mailto:hola@accentiostudios.com" style={linkStyle}>hola@accentiostudios.com</a> para ejercer
            tus derechos de privacidad.
          </p>

          {/* 5 */}
          <h2 style={h2Style}>5. Enlaces a otros sitios web</h2>
          <p style={pStyle}>
            Los servicios pueden contener enlaces a sitios web y aplicaciones de terceros, incluidos sitios web y
            aplicaciones operados por afiliados. Esta Política se aplica únicamente a la información recopilada por
            los servicios.
          </p>
          <p style={pStyle}>
            <strong style={strong}>Accentio</strong> no respalda ni es responsable de las prácticas de terceros o
            de sus sitios web o aplicaciones. No determinamos ni somos responsables de las prácticas de privacidad
            o el contenido de los sitios web o aplicaciones operados por terceros. Tu navegación e interacción en
            cualquier sitio web o servicio de un tercero, incluyendo aquellos que tienen un enlace en nuestro sitio
            web o servicios, están sujetos a las propias reglas y políticas de ese tercero.
          </p>
          <p style={pStyle}>
            No somos responsables ni controlamos a ningún tercero que autorices a acceder a tu Contenido de
            usuario. Si estás utilizando un sitio web o servicio de un tercero y permites que dicho tercero acceda
            a tu Contenido de usuario, lo haces bajo tu propio riesgo.
          </p>

          {/* 6 */}
          <h2 style={h2Style}>6. Cambios a la política de privacidad</h2>
          <p style={pStyle}>
            <strong style={strong}>Accentio</strong> se reserva el derecho de actualizar periódicamente la presente
            política para reflejar los cambios de nuestras prácticas de información. Es tu responsabilidad revisar
            periódicamente el contenido de la Política de Privacidad en el sitio “accentiostudios.com” o
            “accentiostudios.com.br”.
          </p>
          <p style={{ ...pStyle, marginBottom: 0 }}>
            Entenderás que de no expresar lo contrario, significa que has leído, entendido y acordado los términos
            expuestos, lo que constituye tu consentimiento a los cambios establecidos en dichas actualizaciones
            respecto al tratamiento de tus Datos Personales para efectos de la Ley.
          </p>
        </Material>

        {/* footer */}
        <footer style={{ marginTop: "var(--space-8)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-3)" }}>
          <Link href="/" style={backLinkStyle}>← Volver al inicio</Link>
          <span style={{ fontFamily: "'Inter',sans-serif", color: "var(--muted-foreground)", fontSize: 12.5 }}>© Accentio Studios · BR CNPJ 45.024.263/0001-79</span>
        </footer>
      </div>
    </main>
  );
}

/* --------- styles (Excelsior semantic tokens; .dark active via <html>) ---------- */

const pageStyle: CSSProperties = {
  // globals.css locks `body { overflow: hidden }` for the home snap-scroller, so
  // this route needs its OWN scroll container (a plain document can't scroll).
  height: "100dvh",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
  background: "var(--background)",
  color: "var(--foreground)",
  padding: "clamp(28px,6vw,80px) clamp(20px,6vw,48px)",
};

const containerStyle: CSSProperties = { maxWidth: 820, margin: "0 auto" };

const surfaceStyle: CSSProperties = {
  padding: "clamp(24px,4vw,52px)",
  borderRadius: "var(--radius-xl)",
};

const eyebrowStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--primary)",
  fontSize: 13,
  letterSpacing: "0.25em",
  textTransform: "uppercase",
  marginBottom: "var(--space-3)",
};

const h1Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 700,
  color: "var(--foreground)",
  fontSize: "clamp(30px,5vw,52px)",
  lineHeight: 1.06,
  margin: "0 0 var(--space-5)",
};

const h2Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 700,
  color: "var(--foreground)",
  fontSize: "clamp(20px,2.6vw,28px)",
  lineHeight: 1.2,
  margin: "var(--space-10) 0 var(--space-4)",
};

const h3Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 600,
  color: "var(--primary)",
  fontSize: "clamp(16px,1.9vw,19px)",
  margin: "var(--space-6) 0 var(--space-3)",
};

const pStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 16,
  lineHeight: 1.7,
  margin: "0 0 var(--space-4)",
};

const ulStyle: CSSProperties = {
  margin: "0 0 var(--space-4)",
  paddingLeft: 22,
  display: "flex",
  flexDirection: "column",
  gap: "var(--space-2)",
};

const liStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 16,
  lineHeight: 1.6,
};

const strong: CSSProperties = { color: "var(--foreground)", fontWeight: 600 };

const linkStyle: CSSProperties = {
  color: "var(--primary)",
  textDecoration: "none",
  borderBottom: "1px solid color-mix(in srgb, var(--primary) 50%, transparent)",
};

const backLinkStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 14,
  textDecoration: "none",
};

const metaStyle: CSSProperties = { margin: 0, display: "flex", flexDirection: "column", gap: "var(--space-2)" };
const metaRow: CSSProperties = { display: "flex", gap: "var(--space-3)", flexWrap: "wrap" };
const metaKey: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 13,
  minWidth: 92,
  opacity: 0.72,
};
const metaVal: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--foreground)",
  fontSize: 13,
  margin: 0,
  opacity: 0.85,
};
