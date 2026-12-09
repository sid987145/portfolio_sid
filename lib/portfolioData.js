export const PROFILE = {
  name: "Siddharth Chaudhary",
  roleBadge: "Software Engineer · Gurugram",

  headlineLine2:
    "I build web applications and data workflows that make complex operations easier to manage.",

  heroSummary:
    "I'm a full-stack developer focused on MERN applications, API integrations, and data-driven tools. At Reconzo, I build and maintain Seller Central applications for Amazon, Walmart, and Shopify, working on API integrations, reporting dashboards, and order, payment, and reconciliation workflows. Previously, at ECSO Global, I developed and maintained production applications, focusing on application stability, user experience, and performance.",

  email: "sid987145@gmail.com",
  phone: "9015864727",

  resumeUrl:
    "https://drive.google.com/file/d/14PTQGEmOvlASj3ZcTS7KBgJZmcwcm4Lp/view?usp=drivesdk",

  portfolioUrl: "https://sid-chaudhary-portfolio.vercel.app/",

  socials: {
    linkedin: "https://www.linkedin.com/in/siddharth-chaudhary-7735aa157/",
    github: "https://github.com/sid987145",
    instagram: "https://www.instagram.com/0riginal_sid/?next=%2F",
    facebook: "https://www.facebook.com/siddharth.chaudhary.37266"
  }
};

export const MANIFESTO_TOKENS = [
  {
    text: "I enjoy building software that solves practical problems —",
    emphasis: false
  },
  {
    text: "full-stack applications, API integrations, and data-driven tools.",
    emphasis: true
  },
  {
    text: "My work often brings together",
    emphasis: false
  },
  {
    text: "e-commerce, logistics, and payment systems.",
    emphasis: true
  },
  {
    text: "I work with data from different platforms,",
    emphasis: false
  },
  {
    text: "automate reporting and reconciliation workflows,",
    emphasis: true
  },
  {
    text: "and turn complex information into dashboards that teams can actually use.",
    emphasis: false
  }
];

export const EXPERIENCE = [
  {
    id: "reconzo",
    badge: "Current",
    period: "05/2025 – Present",
    role: "Full-Stack Developer",
    company: "Reconzo",
    companyUrl: "https://reconzo.com/",
    location: "Gurugram, India",

    bullets: [
      "Build and maintain Seller Central applications for Amazon, Walmart, and Shopify, supporting order, payment, and reconciliation workflows across 20+ marketplaces.",

      "Integrate 30+ third-party APIs and develop data-driven dashboards with advanced filtering and visualizations, helping reduce manual reporting effort by approximately 47%."
    ],

    tags: [
      "MERN Stack",
      "Seller Central",
      "20+ Marketplaces",
      "30+ API Integrations"
    ]
  },

  {
    id: "ecso",
    badge: "2+ Years",
    period: "09/2022 – 11/2024",
    role: "Application Developer",
    company: "ECSO Global Private Limited",
    companyUrl: "https://www.absolute.ag/",
    location: "Gurugram, India",

    bullets: [
      "Developed and maintained production applications, contributing to a 13% increase in user adoption and a 40%+ reduction in crash rates through code refactoring, automation, and cloud integration."
    ],

    tags: [
      "Application Development",
      "+13% User Adoption",
      "-40% Crash Rate",
      "Cloud & Automation"
    ]
  },

  {
    id: "hexaware",
    badge: "Foundation",
    period: "03/2022 – 08/2022",
    role: "Trainee",
    company: "Hexaware Technologies",
    companyUrl: "https://hexaware.com/",
    location: "Chennai, India",

    bullets: [
      "Completed engineering training in Python and object-oriented programming while contributing to development tasks and collaborating with team members to improve day-to-day operations."
    ],

    tags: [
      "Python",
      "Object-Oriented Programming",
      "Team Collaboration"
    ]
  }
];

export const PROJECTS = [
  {
    id: "geoatmosphere",
    index: "01",
    group: "resume",
    title: "GeoAtmosphere",

    subtitle:
      "Real-time geospatial dashboard for weather, air quality, and location-based insights",

    desc:
      "Built an interactive dashboard that brings together weather, AQI, population, and currency data through external APIs. It includes interactive maps and five-day forecasts, with performance improvements that reduced data-loading time by 35%.",

    date: "06/2026 – 08/2026",
    impact: "35% faster data loading",

    liveUrl:
      "https://weather-project-n09qt4l3w-sids-projects-a6db82bf.vercel.app/",

    image: "/images/proj-geo.jpg",

    tags: [
      "Interactive Maps",
      "Weather & AQI APIs",
      "Currency Data",
      "Data Visualization"
    ]
  },

  {
    id: "smartclip",
    index: "02",
    group: "resume",
    title: "SmartClip",

    subtitle:
      "Browser-based MERN video editor supporting files up to 500MB",

    desc:
      "Developed a full-stack video editing application that lets users upload, preview, and trim videos directly in the browser. Built a custom React video player with frame-accurate trimming controls, bringing video export time to under 10 seconds.",

    date: "05/2025 – 07/2025",
    impact: "500MB files · Under 10s export",

    liveUrl: "https://astonishing-lolly-4a136e.netlify.app/",

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/Smart%20Clip.png",

    tags: [
      "MERN Stack",
      "React.js",
      "Custom Video Player",
      "Frame-Accurate Trimming"
    ]
  },

  {
    id: "data-settle",
    index: "03",
    group: "resume",
    title: "Data-Settle",

    subtitle:
      "Financial reconciliation and platform analytics",

    desc:
      "Built an analytics platform that consolidates transaction data from multiple platforms into clear revenue, profit, and expense views. Automated multi-step data aggregation workflows to make financial information easier to review and understand.",

    date: "02/2025 – 04/2025",
    impact: "Automated data aggregation",

    liveUrl: "https://data-settle.netlify.app/",

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/Data%20Settle.png",

    tags: [
      "Financial Analytics",
      "Data Aggregation",
      "Revenue & Profit",
      "Reconciliation"
    ]
  },

  {
    id: "tetrix",
    index: "04",
    group: "resume",
    title: "Tetrix — Ticket Booking",

    subtitle:
      "Event and theatre ticket booking application built with React and REST APIs",

    desc:
      "Developed a web-based ticket booking platform with a responsive React frontend and RESTful backend. The application handled more than 1,000 seat and event records across 10+ API endpoints, with real-time updates.",

    date: "05/2024 – 08/2024",
    impact: "1,000+ records · 10+ APIs",

    liveUrl: "https://serene-trifle-734394.netlify.app/",

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/tetrix.png",

    tags: [
      "React.js",
      "RESTful APIs",
      "Ticket Booking",
      "Real-Time Updates"
    ]
  },

  {
    id: "upaj-super-app",
    index: "05",
    group: "archive",
    title: "UPAJ — Kisan Ka Super App",

    subtitle:
      "Mobile application for farmer-focused services and everyday workflows",

    desc:
      "Worked on the development of UPAJ, a mobile application designed to bring agricultural services and day-to-day farming workflows together in one place for farmers.",

    date: "Archive",
    impact: "Agritech Application",

    liveUrl: null,

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/upaj.png",

    tags: [
      "Application Development",
      "Mobile Application",
      "Agritech"
    ]
  },

  {
    id: "itrade",
    index: "06",
    group: "archive",
    title: "iTrade",

    subtitle:
      "Online agricultural commodity trading platform",

    desc:
      "Contributed to an application for online agricultural commodity trading, with a focus on supporting order and trade-related workflows.",

    date: "Archive",
    impact: "Commodity Trading",

    liveUrl: null,

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/iTrade.png",

    tags: [
      "Application Development",
      "Agriculture",
      "Trading Platform"
    ]
  },

  {
    id: "upaj-partner",
    index: "07",
    group: "archive",
    title: "Upaj Partner",

    subtitle:
      "Partner operations application for the UPAJ ecosystem",

    desc:
      "Worked on a companion application designed to support partner coordination, field operations, and day-to-day workflows within the UPAJ platform.",

    date: "Archive",
    impact: "Partner Operations",

    liveUrl: null,

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/upajP.png",

    tags: [
      "Application Development",
      "Partner Management",
      "Operations"
    ]
  },

  {
    id: "speech-module",
    index: "08",
    group: "archive",
    title: "Speech Module — Python",

    subtitle:
      "Applied R&D project focused on speech-to-text transcription",

    desc:
      "Developed a Python-based research prototype for capturing voice input and converting spoken content into text through speech-to-text functionality.",

    date: "Archive",
    impact: "Python R&D",

    liveUrl: null,

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/speech.png",

    tags: [
      "Python",
      "Speech-to-Text",
      "Research & Development"
    ]
  },

  {
    id: "bb8-star-wars",
    index: "09",
    group: "archive",
    title: "BB-8 — Star Wars Robotics Showcase",

    subtitle:
      "Design and development project · NK-Learnicare Winner",

    desc:
      "Created an interactive design and development project featuring the BB-8 droid from Star Wars. The project was recognized as an NK-Learnicare Winner.",

    date: "Archive",
    impact: "NK-Learnicare Winner",

    liveUrl: null,

    image:
      "https://raw.githubusercontent.com/sid987145/myportfolio/main/src/assets/img/droide.jpeg",

    tags: [
      "Design & Development",
      "Interactive Project",
      "Award Recognition"
    ]
  }
];

export const SKILL_GROUPS = [
  {
    title: "Languages & Core Concepts",
    dots: 4,
    items: [
      "JavaScript",
      "Python",
      "SQL",
      "Object-Oriented Programming",
      "Data Structures"
    ]
  },

  {
    title: "Frontend Development",
    dots: 4,
    items: [
      "React.js",
      "Next.js",
      "Redux",
      "HTML",
      "CSS",
      "Responsive Design",
      "Cross-Browser Compatibility"
    ]
  },

  {
    title: "Backend & Databases",
    dots: 4,
    items: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "PostgreSQL",
      "API Development",
      "Database Management",
      "Authentication & Authorization"
    ]
  },

  {
    title: "Cloud & Development Tools",
    dots: 4,
    items: [
      "Google Cloud Platform",
      "Docker",
      "GitHub",
      "Bitbucket",
      "Jira",
      "Power BI",
      "Sourcetree"
    ]
  },

  {
    title: "Development Environments",
    dots: 4,
    items: [
      "Visual Studio Code",
      "Xcode"
    ]
  },

  {
    title: "Engineering & Collaboration",
    dots: 4,
    items: [
      "Agile & Scrum",
      "Problem-Solving",
      "Team Collaboration",
      "Leadership",
      "Adaptability",
      "Time Management"
    ]
  }
];

export const CERTIFICATES = [
  {
    issuer: "upGrad",
    title: "Full-Stack Web Development with JavaScript"
  },

  {
    issuer: "IIT Roorkee",
    title: "Cyber Security Course"
  },

  {
    issuer: "Qwiklabs",
    title: "Google Cloud"
  },

  {
    issuer: "Cisco Networking Academy",
    title: "Introduction to IoT"
  }
];

export const EDUCATION = {
  degree:
    "Bachelor of Technology in Computer Science and Information Technology",

  institution:
    "Krishna Institute of Engineering and Technology",

  location: "Ghaziabad, India"
};
