/**
 * Root layout — wraps every page in the Juiced! site.
 *
 * Fonts: Fraunces (display serif, warm humanist) + Inter Tight (body sans).
 * Exposed as CSS variables consumed in globals.css.
 */
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter_Tight } from "next/font/google";
import { ApolloWrapper } from "@/lib/apollo/wrapper";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

const interTight = Inter_Tight({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Juiced!",
    default: "Juiced! — Herbs, Teas & Small Rituals",
  },
  description:
    "A neighborhood apothecary in North Carolina. Herbs, teas, supplements, and skincare — sourced with care, shared in community.",
  openGraph: {
    siteName: "Juiced!",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-brand-paper text-brand-ink">
        <ApolloWrapper>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ApolloWrapper>
      </body>
    </html>
  );
}
