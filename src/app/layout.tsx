import type { Metadata } from "next";
import { Fraunces, Parisienne, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

// Letra manuscrita de pluma para las cartas del buzón
const parisienne = Parisienne({
  variable: "--font-pluma",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Polo Norte",
  description:
    "Envía tu carta navideña al Polo Norte y recibe una postal festiva de Santa Claus.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: Chrome en iPhone agrega __gcrremoteframetoken a <html>
    <html
      suppressHydrationWarning
      lang="es"
      className={`${fraunces.variable} ${parisienne.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FBF6EE] text-[#241914] font-sans">
        {children}
      </body>
    </html>
  );
}
