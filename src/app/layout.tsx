import type { Metadata, Viewport } from "next";
import "@/excelsior/styles/excelsior.css";
import "./globals.css";

const SITE_URL = "https://accentiostudios.com";
const TITLE = "Accentio Studios — El viaje de crear";
const DESCRIPTION =
  "Diseñamos y construimos productos digitales con UX al centro. Sube a bordo — el despegue empieza con un scroll.";

export const metadata: Metadata = {
  // required so og:image/url resolve to ABSOLUTE urls (LinkedIn/WhatsApp/X
  // reject relative ones and fall back to scraping the DOM for any image)
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  icons: { icon: "/favicon.png", shortcut: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    type: "website",
    siteName: "Accentio Studios",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    locale: "es_ES",
    // Explicit og:image — without it LinkedIn/WhatsApp scrape the DOM and pick
    // the first big image they find (it was grabbing a testimonial avatar).
    images: [
      {
        url: "/OG_ES.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Accentio Studios — El viaje de crear",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/OG_ES.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0B1E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Dark (space-blue) is the primary Excelsior theme.
  return (
    <html lang="es" className="dark">
      <body>{children}</body>
    </html>
  );
}
