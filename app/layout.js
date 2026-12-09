import "./globals.css";
import { PROFILE } from "../lib/portfolioData";
import PersonSchema from "../components/PersonSchema";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sid-chaudhary-portfolio.vercel.app";

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sid Chaudhary (Siddharth Chaudhary) — Full-Stack Software Engineer",
    template: "%s | Sid Chaudhary"
  },
  description:
    "Portfolio of Sid Chaudhary (Siddharth Chaudhary), Full-Stack Software Engineer at Reconzo in Gurugram building MERN & Next.js apps, Seller Central platforms across 20+ marketplaces, and 30+ API integrations.",
  keywords: [
    "Sid Chaudhary",
    "Sid Chaudhary portfolio",
    "Siddharth Chaudhary",
    "Siddharth Chaudhary portfolio",
    "Software Engineer Gurugram",
    "Full-Stack Developer",
    "MERN Stack Developer",
    "Next.js Developer",
    "React.js",
    "Node.js",
    "Seller Central",
    "Reconzo",
    "API Integrations"
  ],
  authors: [{ name: "Siddharth Chaudhary (Sid Chaudhary)", url: SITE_URL }],
  creator: PROFILE.name,
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Sid Chaudhary — Portfolio",
    title: "Sid Chaudhary (Siddharth Chaudhary) — Full-Stack Software Engineer",
    description:
      "Portfolio of Sid Chaudhary (Siddharth Chaudhary) — MERN & Next.js applications, Seller Central platforms across 20+ marketplaces, and automated reporting dashboards.",
    images: [
      {
        url: "/images/hero-titanium.jpg",
        width: 1376,
        height: 768,
        alt: "Sid Chaudhary (Siddharth Chaudhary) — Software Engineer Portfolio"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Sid Chaudhary (Siddharth Chaudhary) — Full-Stack Software Engineer",
    description:
      "MERN & Next.js applications, API integrations, Seller Central platforms, and data-driven dashboards.",
    images: ["/images/hero-titanium.jpg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <PersonSchema />
        {children}
      </body>
    </html>
  );
}