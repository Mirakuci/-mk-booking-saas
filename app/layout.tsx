import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "MK Digital Studio — Rezervační systém",
  description:
    "Moderní online rezervační systém pro freelancery, konzultanty a služby. Jednoduchá rezervace termínu online.",
  openGraph: {
    title: "MK Digital Studio — Rezervační systém",
    description:
      "Moderní online rezervační systém s admin panelem a napojením na databázi.",
    type: "website",
    locale: "cs_CZ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <body className={`${geistSans.variable} antialiased`}>{children}</body>
    </html>
  );
}
