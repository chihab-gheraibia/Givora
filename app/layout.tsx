import type { Metadata, Viewport } from "next";
import { Manrope, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Givora — Give better. Together.",
    template: "%s · Givora",
  },
  description:
    "Givora is the global giving platform: discover verified causes, give in your currency, and follow every impact in real time. No borders. No guesswork. Just good, done visibly.",
  keywords: ["global giving", "donations", "crowdfunding", "impact", "transparency", "nonprofits"],
  authors: [{ name: "Givora" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Givora",
    title: "Givora — Give better. Together.",
    description: "The global giving platform. Give in your currency, follow every impact in real time.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Givora — Give better. Together.",
    description: "The global giving platform. Give in your currency, follow every impact in real time.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070B14",
  width: "device-width",
  initialScale: 1,
};

const fontClasses = [sans.variable, serif.variable].join(" ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontClasses}>
      <body>
        <div className="aurora-bg" />
        <div className="grain" />
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
