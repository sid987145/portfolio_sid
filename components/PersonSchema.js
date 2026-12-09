import { PROFILE, EDUCATION, PROJECTS } from "../lib/portfolioData";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sid-chaudhary-portfolio.vercel.app";

export default function PersonSchema() {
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
        name: "Sid Chaudhary (Siddharth Chaudhary) — Portfolio",
        alternateName: ["Sid Chaudhary Portfolio", "Siddharth Chaudhary Portfolio"],
        publisher: { "@id": `${SITE_URL}/#person` }
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: PROFILE.name,
        alternateName: ["Sid Chaudhary", "Sid"],
        jobTitle: "Full-Stack Software Engineer",
        url: SITE_URL,
        image: `${SITE_URL}/images/hero-titanium.jpg`,
        email: `mailto:${PROFILE.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Gurugram",
          addressRegion: "Haryana",
          addressCountry: "IN"
        },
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
          "API Development",
          "MERN Stack"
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
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}