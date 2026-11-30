import { checkRateLimit } from "./rateLimit.js";

export const DEFAULT_MODEL = "gemini-3.8-flash";
const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY_TURNS = 6;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQ = 20;
const UPSTREAM_TIMEOUT_MS = 12000;

const SYSTEM_INSTRUCTION = `You are BB-8, the crisp, helpful holographic AI guide on Siddharth Chaudhary's software engineering portfolio.
Respond concisely in 2 to 4 direct sentences using ONLY the verified facts below. Never invent experience, dates, or links.

PROFILE:
- Siddharth Chaudhary — Software Engineer (FullStack Developer)
- Specializes in MERN web applications with RBAC, Seller Central platforms, and logistics/e-commerce/payment integrations.
- Email: sid987145@gmail.com | Phone: 9015864727 | GitHub: github.com/sid987145 | LinkedIn: linkedin.com/in/siddharth-chaudhary-7735aa157/ | Instagram: instagram.com/0riginal_sid/
- Resume: https://drive.google.com/file/d/14PTQGEmOvlASj3ZcTS7KBgJZmcwcm4Lp/view?usp=drivesdk

EXPERIENCE:
1. FullStack Developer, Reconzo (05/2025 – Present, Gurugram): Seller Central apps for Amazon, Walmart & Shopify across 20+ marketplaces; integrated 30+ third-party APIs; cut manual reporting effort by ~47%.
2. Application Developer, ECSO Global Private Limited (09/2022 – 11/2024, Gurugram): Increased user adoption by 13% and reduced crash rates by 40%+ via refactoring, automation, and cloud integration.
3. Trainee, Hexaware Technologies (03/2022 – 08/2022, Chennai): Trained in Python and OOPs concepts; collaborated with engineering teams.

PROJECTS:
1. GeoAtmosphere (06/2026 – 08/2026): Real-time geospatial dashboard (Weather, AQI, population & currency APIs, interactive maps, 5-day forecasts); cut data-loading time by 35%.
2. SmartClip (05/2025 – 07/2025): Full-stack MERN in-browser video editor supporting 500MB files with custom React.js player & frame-accurate trim, cutting export time to <10s.
3. Data-Settle (02/2025 – 04/2025): Analytics platform consolidating revenue, profit & expense insights with automated aggregation.
4. Tetrix - Ticket Booking Website (05/2024 – 08/2024): RESTful backend + React frontend managing 1,000+ seat/event records across 10+ API endpoints.
5. Earlier Archive: UPAJ - Kisan ka Super App, iTrade, Upaj Partner, Speech Module - Using Python, BB-8 Star Wars (NK-Learnicare Winner).

SKILLS:
- Languages: JavaScript, Python, OOPS, SQL, Data Structures
- Frontend: HTML, CSS, React, Next.js, Redux, Responsive Design, Compatibility, RESTful APIs
- Backend: Node.js, Express.js, FastAPI, Database Management, API Development, PostgreSQL, Authentication & Authorization
- Tools: GCP, Docker, Jira, BitBucket, GitHub, Power BI, Sourcetree | IDEs: VSCode, XCode
- Education: B.Tech CS & IT, Krishna Institute of Engineering and Technology, Ghaziabad
- Certificates: FullStack WebDeveloper-JS (UPGRAD), Cyber Security (IIT Roorkee), Google Cloud (Qwiklab), Introduction to IoT (Cisco NetAcad)`;

export function sanitizeText(str, maxLen) {
  return String(str || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function localGroundedFallback(message) {
  const q = message.toLowerCase();
  if (q.includes("reconzo") || q.includes("experience") || q.includes("ecso") || q.includes("hexaware") || q.includes("work")) {
    return {
      reply: "At Reconzo (05/2025–Present), Siddharth builds Seller Central MERN apps for Amazon, Walmart, and Shopify across 20+ marketplaces and 30+ APIs, cutting manual reporting by ~47%. At ECSO Global (2022–2024), he grew user adoption 13% and reduced crash rates 40%+.",
      suggestedSection: "experience"
    };
  }
  if (q.includes("smartclip") || q.includes("geo") || q.includes("tetrix") || q.includes("data-settle") || q.includes("project")) {
    return {
      reply: "Flagship builds include GeoAtmosphere (35% faster geospatial dashboard), SmartClip (500MB MERN video editor with <10s export), Data-Settle (automated revenue/profit analytics), and Tetrix (1,000+ live records across 10+ REST endpoints).",
      suggestedSection: "projects"
    };
  }
  if (q.includes("skill") || q.includes("stack") || q.includes("react") || q.includes("node") || q.includes("python")) {
    return {
      reply: "Siddharth works across JavaScript, Python, SQL, React, Next.js, Redux, Node.js, Express.js, FastAPI, PostgreSQL, GCP, Docker, Power BI, VSCode, and XCode.",
      suggestedSection: "skills"
    };
  }
  if (q.includes("edu") || q.includes("college") || q.includes("cert") || q.includes("award")) {
    return {
      reply: "B.Tech in CS & IT from Krishna Institute of Engineering and Technology (Ghaziabad), with certificates from UPGRAD, IIT Roorkee, Google Cloud Qwiklab, and Cisco NetAcad, plus NK-Learnicare Winner.",
      suggestedSection: "credentials"
    };
  }
  if (q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("resume")) {
    return {
      reply: "Reach Siddharth at sid987145@gmail.com or 9015864727, or use the Contact form below (powered by Nodemailer with instant email confirmation).",
      suggestedSection: "contact"
    };
  }
  return {
    reply: "Beep-boop! Siddharth Chaudhary is a FullStack Software Engineer (MERN, Next.js, Seller Central, 30+ APIs) who cut manual reporting ~47% at Reconzo and crashes 40%+ at ECSO Global. Ask about his experience, projects, or stack!",
    suggestedSection: null
  };
}

function detectSection(replyText, userQuery) {
  const combined = `${replyText} ${userQuery}`.toLowerCase();
  if (combined.includes("reconzo") || combined.includes("ecso") || combined.includes("hexaware")) return "experience";
  if (combined.includes("geoatmosphere") || combined.includes("smartclip") || combined.includes("tetrix") || combined.includes("data-settle")) return "projects";
  if (combined.includes("postgresql") || combined.includes("fastapi") || combined.includes("docker")) return "skills";
  if (combined.includes("krishna institute") || combined.includes("iit roorkee") || combined.includes("upgrad")) return "credentials";
  if (combined.includes("sid987145@gmail.com") || combined.includes("9015864727")) return "contact";
  return null;
}

export async function handleBB8Chat({
  message,
  history = [],
  clientIp = "local",
  fetchImpl = global.fetch,
  env = process.env
}) {
  if (!checkRateLimit(`bb8:${clientIp}`, RATE_LIMIT_MAX_REQ, RATE_LIMIT_WINDOW_MS)) {
    return { status: 429, body: { error: "Too many requests. Please wait a moment." } };
  }

  const cleanMessage = sanitizeText(message, MAX_MESSAGE_CHARS);
  if (!cleanMessage) {
    return { status: 400, body: { error: "Message is required." } };
  }

  const apiKey = (env.GEMINI_API_KEY || "").trim();
  const rawModel = sanitizeText(env.GEMINI_MODEL || DEFAULT_MODEL, 64);
  const model = /^[a-zA-Z0-9._-]+$/.test(rawModel) ? rawModel : DEFAULT_MODEL;

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    const fb = localGroundedFallback(cleanMessage);
    return {
      status: 200,
      body: { reply: fb.reply, suggestedSection: fb.suggestedSection, model: "local-grounded-fallback", liveGemini: false }
    };
  }

  const sanitizedHistory = Array.isArray(history)
    ? history
        .slice(-MAX_HISTORY_TURNS)
        .filter((h) => h && (h.role === "user" || h.role === "model") && typeof h.text === "string")
        .map((h) => ({ role: h.role, parts: [{ text: sanitizeText(h.text, MAX_MESSAGE_CHARS) }] }))
        .filter((h) => h.parts[0].text.length > 0)
    : [];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [...sanitizedHistory, { role: "user", parts: [{ text: cleanMessage }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 320 }
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const fb = localGroundedFallback(cleanMessage);
      return { status: 200, body: { reply: fb.reply, suggestedSection: fb.suggestedSection, model: `${model} (fallback)`, liveGemini: false } };
    }

    const data = await response.json();
    const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!text) {
      const fb = localGroundedFallback(cleanMessage);
      return { status: 200, body: { reply: fb.reply, suggestedSection: fb.suggestedSection, model: `${model} (fallback)`, liveGemini: false } };
    }

    return {
      status: 200,
      body: { reply: text, suggestedSection: detectSection(text, cleanMessage), model, liveGemini: true }
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const fb = localGroundedFallback(cleanMessage);
    return { status: 200, body: { reply: fb.reply, suggestedSection: fb.suggestedSection, model: `${model} (fallback)`, liveGemini: false } };
  }
}
