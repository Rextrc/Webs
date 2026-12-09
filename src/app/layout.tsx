import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { MotionPreferences } from "@/components/providers/MotionPreferences";
import { TransitionProvider } from "@/components/providers/TransitionProvider";
import { abs, site } from "@/content/site";
import "./globals.css";

const sans = localFont({
  src: "../fonts/Inter-Variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const grotesk = localFont({
  src: "../fonts/SpaceGrotesk-Variable.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

const mono = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    default: `${site.brand}. Photography by ${site.photographer}`,
    template: `%s. ${site.brand}`,
  },
  description: site.description,
  applicationName: site.brand,
  authors: [{ name: site.photographer }],
  creator: site.photographer,
  keywords: [site.brand, site.photographer, "photography", "photographer", "portfolio"],
  alternates: { canonical: abs("/") },
  openGraph: {
    type: "website",
    siteName: site.brand,
    locale: "en_US",
    url: abs("/"),
    title: `${site.brand}. Photography by ${site.photographer}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.brand}. Photography by ${site.photographer}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.photographer,
  brand: { "@type": "Brand", name: site.brand },
  jobTitle: "Photographer",
  url: site.url,
  sameAs: [site.instagram.url],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.locale} className={`${sans.variable} ${grotesk.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <MotionPreferences>
          <TransitionProvider>
            <SmoothScroll>
              <Header />
              <main id="main" tabIndex={-1} className="outline-none">
                {children}
              </main>
              <Footer />
            </SmoothScroll>
          </TransitionProvider>
        </MotionPreferences>
      </body>
    </html>
  );
}
