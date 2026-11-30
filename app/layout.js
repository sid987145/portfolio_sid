import "./globals.css";
import { PROFILE, EDUCATION, PROJECTS } from "../lib/portfolioData";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://sidportfolieo.netlify.app";

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Siddharth Chaudhary — Full-Stack Software Engineer (MERN, Next.js & APIs)",
    template: "%s | Siddharth Chaudhary"
  },
  description:
    "Full-stack software engineer at Reconzo building MERN Seller Central applications across 20+ marketplaces, 30+ API integrations, reporting dashboards, and production web & mobile systems.",
  keywords: [
    "Siddharth Chaudhary",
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
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Siddharth Chaudhary — Portfolio",
    title: "Siddharth Chaudhary — Full-Stack Software Engineer",
    description:
      "Building MERN web applications, Seller Central platforms across 20+ marketplaces, and automated reconciliation & reporting dashboards.",
    images: [
      {
        url: "/images/hero-titanium.jpg",
        width: 1376,
        height: 768,
        alt: "Siddharth Chaudhary — Software Engineer Portfolio"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Siddharth Chaudhary — Full-Stack Software Engineer",
    description:
      "MERN applications, API integrations, Seller Central platforms, and data-driven dashboards.",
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
  const featuredProjects = PROJECTS.filter((p) => p.liveUrl).map((p, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    item: {
      "@type": "SoftwareApplication",
      name: p.title,
      description: p.desc,
      url: p.liveUrl,
      applicationCategory: "WebApplication",
      author: { "@id": `${SITE_URL}/#person` }
    }
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Siddharth Chaudhary — Software Engineer Portfolio",
        publisher: { "@id": `${SITE_URL}/#person` }
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: PROFILE.name,
        jobTitle: "Full-Stack Developer",
        url: SITE_URL,
        email: `mailto:${PROFILE.email}`,
        worksFor: {
          "@type": "Organization",
          name: "Reconzo",
          url: "https://reconzo.com/"
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: EDUCATION.institution
        },
        sameAs: [
          PROFILE.socials.linkedin,
          PROFILE.socials.github,
          PROFILE.socials.instagram,
          PROFILE.socials.facebook
        ],
        knowsAbout: [
          "JavaScript",
          "React.js",
          "Next.js",
          "Node.js",
          "Express.js",
          "FastAPI",
          "PostgreSQL",
          "Python",
          "Docker",
          "Google Cloud Platform",
          "API Development"
        ]
      },
      {
        "@type": "ItemList",
        name: "Featured Software Projects",
        itemListElement: featuredProjects
      }
    ]
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
