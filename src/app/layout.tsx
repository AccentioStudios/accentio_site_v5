import type { Metadata, Viewport } from "next";
import "@/excelsior/styles/excelsior.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accentio Studios — El viaje de crear",
  description:
    "Diseñamos y construimos productos digitales con UX al centro. Sube a bordo — el despegue empieza con un scroll.",
  icons: { icon: "/favicon.png", shortcut: "/favicon.png", apple: "/favicon.png" },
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
