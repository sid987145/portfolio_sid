"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Menu, ChevronDown, Plus, X, ChevronLeft, ChevronRight,
  GraduationCap, Award, Trophy, FileText, ArrowUpRight, Github, Check, Zap, Film
} from "lucide-react";
import {
  PROFILE, MANIFESTO_TOKENS, EXPERIENCE, PROJECTS, SKILL_GROUPS, CERTIFICATES, EDUCATION
} from "../lib/portfolioData";
import { unlockBB8Audio } from "../lib/bb8Audio";
import BB8HologramAgent from "./BB8HologramAgent";
import { LinkedInIcon, GitHubIcon, InstagramIcon, FacebookIcon } from "./SocialIcons";

export default function PortfolioClient() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [toast, setToast] = useState("");
  const [selectedProjIdx, setSelectedProjIdx] = useState(-1);
  const [litCount, setLitCount] = useState(MANIFESTO_TOKENS.length);

  // Full-stack Contact state (calls /api/contact Nodemailer route)
  const [contact, setContact] = useState({ firstName: "", lastName: "", email: "", phone: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [contactErr, setContactErr] = useState("");
  const [contactDone, setContactDone] = useState(false);
  const [contactStatusMsg, setContactStatusMsg] = useState("");

  const heroTrackRef = useRef(null);
  const heroMediaRef = useRef(null);
  const heroL1Ref = useRef(null);
  const heroL2Ref = useRef(null);
  const manifestoRef = useRef(null);
  const carouselRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 2400);
  }, []);

  const copyText = useCallback((text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`Copied: ${text}`)).catch(() => showToast(text));
    } else {
      showToast(text);
    }
  }, [showToast]);

  useEffect(() => {
    const unlock = () => unlockBB8Audio();
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Unified Site-Wide Scroll Reveal Observer (Sections, Cards, Contact & Footer)
  useEffect(() => {
    const nodes = document.querySelectorAll(".reveal");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduced) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  // Unified Apple scroll choreography (Hero scrub + Manifesto word highlight)
  useEffect(() => {
    let ticking = false;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function update() {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));

      if (reduced) return;

      const track = heroTrackRef.current;
      const media = heroMediaRef.current;
      const l1 = heroL1Ref.current;
      const l2 = heroL2Ref.current;
      if (track && media && l1 && l2) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

        media.style.transform = `scale(${(1 + progress * 0.16).toFixed(4)})`;
        media.style.opacity = (1 - Math.max(0, (progress - 0.75) / 0.25) * 0.45).toFixed(3);

        const p1 = Math.min(1, progress / 0.42);
        l1.style.opacity = (1 - p1).toFixed(3);
        l1.style.transform = `translateY(${(-p1 * 48).toFixed(1)}px) scale(${(1 - p1 * 0.04).toFixed(4)})`;
        l1.style.pointerEvents = p1 > 0.65 ? "none" : "auto";

        let p2Opacity = 0;
        let p2Y = 32;
        if (progress > 0.4) {
          const enter = Math.min(1, (progress - 0.4) / 0.26);
          const exit = progress > 0.84 ? Math.min(1, (progress - 0.84) / 0.16) : 0;
          p2Opacity = enter * (1 - exit);
          p2Y = (1 - enter) * 32 - exit * 28;
        }
        l2.style.opacity = p2Opacity.toFixed(3);
        l2.style.transform = `translateY(${p2Y.toFixed(1)}px)`;
      }

      if (manifestoRef.current) {
        const r = manifestoRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const ratio = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / Math.max(1, vh * 0.66 + r.height * 0.35)));
        setLitCount(Math.floor(ratio * (MANIFESTO_TOKENS.length + 1)));
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keyboard modal controls
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setSelectedProjIdx(-1);
      if (selectedProjIdx >= 0) {
        if (e.key === "ArrowRight") setSelectedProjIdx((i) => (i + 1) % PROJECTS.length);
        if (e.key === "ArrowLeft") setSelectedProjIdx((i) => (i - 1 + PROJECTS.length) % PROJECTS.length);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProjIdx]);

  async function handleContactSubmit(e) {
    e.preventDefault();
    setContactErr("");
    if (!contact.firstName.trim() || !contact.lastName.trim() || !contact.email.trim() || !contact.message.trim()) {
      setContactErr("Please fill in your name, email address, and message.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact)
      });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        setContactStatusMsg(data.message || "Message sent and confirmation email delivered.");
        setContactDone(true);
        showToast("Message sent");
      } else {
        setContactErr(data.message || "Could not send message. Check SMTP_PASS in .env.local or use the direct email link.");
      }
    } catch (err) {
      setContactErr("Network error reaching /api/contact. You can also email sid987145@gmail.com directly.");
    } finally {
      setSending(false);
    }
  }

  const slideProjects = (dir) => {
    const track = carouselRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * 440, behavior: "smooth" });
  };

  const activeProject = selectedProjIdx >= 0 ? PROJECTS[selectedProjIdx] : null;

  return (
    <div>
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />

      <div className={`dynamic-toast ${toast ? "is-shown" : ""}`} role="status" aria-live="polite">
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#ffffff" }} />
        <span>{toast}</span>
      </div>

      {/* Minimal Navigation — Larger Logo, Clean Links, Single CTA */}
      <header className="apple-nav">
        <div className="container-xl nav-inner">
          <a href="#overview" aria-label="Siddharth Chaudhary Home" style={{ display: "inline-flex", alignItems: "center" }}>
            <img src="/images/logo.png" alt="Siddharth Chaudhary Logo" className="nav-logo" />
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#overview" className="link-glide">Overview</a>
            <a href="#experience" className="link-glide">Experience</a>
            <a href="#projects" className="link-glide">Projects</a>
            <a href="#skills" className="link-glide">Skills</a>
            <a href="#credentials" className="link-glide">Credentials</a>
            <a href="#contact" className="link-glide">Contact</a>
          </nav>

          <div className="nav-actions">
            <a href="#contact" className="pill-btn primary">Let&apos;s Connect</a>
            <button type="button" className="mobile-toggle" aria-label="Menu" onClick={() => setMobileOpen((p) => !p)}>
              <Menu size={20} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            {["overview", "experience", "projects", "skills", "credentials", "contact"].map((id) => (
              <a key={id} href={`#${id}`} className="link-glide" onClick={() => setMobileOpen(false)} style={{ textTransform: "capitalize" }}>{id}</a>
            ))}
          </div>
        )}
      </header>

      <main>
        {/* 1. Scroll-Scrubbed Hero */}
        <section id="overview" className="hero-track" ref={heroTrackRef}>
          <div className="hero-sticky">
            <div className="hero-media" ref={heroMediaRef}>
              <img src="/images/hero-titanium.jpg" alt="Brushed titanium sculptural rings" />
            </div>
            <div className="hero-vignette" />

            <div className="hero-layer" ref={heroL1Ref}>
              <div className="hero-badge">
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ffffff" }} />
                <span>{PROFILE.roleBadge}</span>
              </div>
              <h1 className="hero-h1 titanium-text">{PROFILE.name}.</h1>
              <p className="hero-sub">{PROFILE.headlineLine2}</p>
              <p className="hero-bio">{PROFILE.heroSummary}</p>
              <div className="hero-cta-row">
                <a href="#projects" className="pill-btn primary lg">See Selected Builds</a>
                <a href="#experience" className="pill-btn lg">Work History</a>
              </div>
              <div className="scroll-cue">
                <span>Scroll</span>
                <ChevronDown size={15} />
              </div>
            </div>

            <div className="hero-layer" ref={heroL2Ref} style={{ opacity: 0, pointerEvents: "none" }}>
              <p className="eyebrow">Production-First Engineering</p>
              <h2 className="section-title" style={{ color: "#ffffff", marginBottom: 18 }}>
                Built for real operational load.
              </h2>
              <p className="hero-bio" style={{ marginBottom: 0 }}>
                From reconciling orders across Amazon, Walmart, and Shopify to trimming 500MB video in the browser in under 10 seconds.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Scroll-Lit Manifesto */}
        <section id="craft" className="section-band">
          <div className="container-md reveal">
            <p className="eyebrow">How I Work</p>
            <div className="manifesto-text" ref={manifestoRef}>
              {MANIFESTO_TOKENS.map((tok, i) => (
                <span key={tok.text} className={`m-word ${tok.emphasis ? "is-emphasis" : ""} ${i < litCount ? "is-lit" : ""}`}>
                  {tok.text}{" "}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Measured Impact Bento */}
        <section className="section-band alt">
          <div className="container-xl">
            <div className="section-header reveal">
              <div>
                <p className="eyebrow">Track Record</p>
                <h2 className="section-title titanium-text">Numbers from production.</h2>
              </div>
              <p className="section-sub">
                Measured outcomes shipped across Seller Central operations, application reliability, and browser performance.
              </p>
            </div>

            <div className="bento-grid-12">
              <article className="bento-card col-7 reveal" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div className="card-pad">
                  <p className="eyebrow">ECSO Global Private Limited</p>
                  <h3 style={{ fontSize: 25, fontWeight: 600, margin: "0 0 8px" }}>40%+ fewer crashes. 13% higher adoption.</h3>
                  <p style={{ fontSize: 14, color: "#a1a1aa", lineHeight: 1.6, maxWidth: 440, margin: 0 }}>
                    Refactored legacy modules, automated release workflows, and moved critical workloads onto cloud infrastructure.
                  </p>
                </div>
                <div className="studio-img-box">
                  <img src="/images/mobile-studio.jpg" alt="Minimalist dark titanium smartphone silhouette" loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="bento-card col-5 reveal reveal-delay-1" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div className="card-pad">
                  <p className="eyebrow">Reconzo · Seller Central</p>
                  <h3 style={{ fontSize: 25, fontWeight: 600, margin: "0 0 8px" }}>~47% less manual reporting.</h3>
                  <p style={{ fontSize: 14, color: "#a1a1aa", lineHeight: 1.6, margin: 0 }}>
                    Unified Amazon, Walmart, and Shopify feeds across 20+ marketplaces and 30+ third-party APIs.
                  </p>
                </div>
                <div className="studio-img-box">
                  <img src="/images/systems-studio.jpg" alt="Obsidian glass systems architecture" loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="bento-card col-4 card-pad reveal">
                <Zap size={18} color="#d4d4d8" style={{ marginBottom: 18 }} />
                <div className="titanium-text" style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.1 }}>35%</div>
                <div style={{ fontSize: 14, fontWeight: 500, margin: "6px 0" }}>Faster Data Loading</div>
                <p style={{ fontSize: 12.5, color: "#a1a1aa", lineHeight: 1.55, margin: 0 }}>
                  GeoAtmosphere live geospatial dashboard combining Weather, AQI, population, and currency APIs.
                </p>
              </article>

              <article className="bento-card col-4 card-pad reveal reveal-delay-1">
                <Film size={18} color="#d4d4d8" style={{ marginBottom: 18 }} />
                <div className="titanium-text" style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.1 }}>&lt;10s</div>
                <div style={{ fontSize: 14, fontWeight: 500, margin: "6px 0" }}>500MB Video Export</div>
                <p style={{ fontSize: 12.5, color: "#a1a1aa", lineHeight: 1.55, margin: 0 }}>
                  SmartClip frame-accurate in-browser trimmer built with a custom React.js video player.
                </p>
              </article>

              <article className="bento-card col-4 card-pad reveal reveal-delay-2">
                <Trophy size={18} color="#d4d4d8" style={{ marginBottom: 18 }} />
                <div className="titanium-text" style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.1 }}>1,000+</div>
                <div style={{ fontSize: 14, fontWeight: 500, margin: "6px 0" }}>Live Event Records</div>
                <p style={{ fontSize: 12.5, color: "#a1a1aa", lineHeight: 1.55, margin: 0 }}>
                  Tetrix booking APIs across 10+ endpoints, plus NK-Learnicare Winner for BB-8 robotics showcase.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 4. Experience */}
        <section id="experience" className="section-band">
          <div className="container-xl">
            <div className="section-header reveal">
              <div>
                <p className="eyebrow">Experience</p>
                <h2 className="section-title titanium-text">Where I&apos;ve shipped.</h2>
              </div>
              <p className="section-sub">
                From enterprise commerce platforms and API integrations to production mobile and web systems.
              </p>
            </div>

            <div className="grid-3">
              {EXPERIENCE.map((exp, idx) => (
                <article key={exp.id} className={`bento-card card-pad reveal ${idx === 1 ? "reveal-delay-1" : idx === 2 ? "reveal-delay-2" : ""}`} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 18 }}>
                      <span className="tag-chip" style={{ color: exp.badge === "Current" ? "#ffffff" : "#a1a1aa", borderColor: exp.badge === "Current" ? "rgba(255,255,255,0.28)" : undefined }}>
                        {exp.badge}
                      </span>
                      <span className="mono" style={{ fontSize: 11.5, color: "#71717a" }}>{exp.period}</span>
                    </div>
                    <h3 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 4px" }}>{exp.role}</h3>
                    <div style={{ fontSize: 13.5, color: "#d4d4d8", marginBottom: 14 }}><a href={exp.companyUrl} target="_blank" rel="noopener noreferrer" className="apple-blue-link">{exp.company} <ArrowUpRight size={13} /></a> <span style={{ color: "#71717a" }}>· {exp.location}</span></div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {exp.bullets.map((b, i) => (
                        <p key={i} style={{ fontSize: 13.5, color: "#a1a1aa", lineHeight: 1.6, margin: 0 }}>{b}</p>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 22, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                    {exp.tags.map((t) => <span key={t} className="tag-chip">{t}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Projects — Apple-Style Horizontal Carousel with Left & Right Buttons */}
        <section id="projects" className="section-band alt">
          <div className="container-xl">
            <div className="section-header reveal">
              <div>
                <p className="eyebrow">Projects</p>
                <h2 className="section-title titanium-text">Selected builds.</h2>
              </div>

              <div className="carousel-controls" aria-label="Scroll projects">
                <button type="button" className="carousel-arrow-btn" aria-label="Previous projects" onClick={() => slideProjects(-1)}>
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className="carousel-arrow-btn" aria-label="Next projects" onClick={() => slideProjects(1)}>
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="carousel-track reveal" ref={carouselRef}>
              {PROJECTS.map((proj, realIdx) => (
                <article
                  key={proj.id}
                  className="bento-card carousel-slide"
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedProjIdx(realIdx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProjIdx(realIdx);
                    }
                  }}
                >
                  <div>
                    <div className="project-thumb">
                      <img src={proj.image} alt={proj.title} loading="lazy" decoding="async" />
                    </div>
                    <div className="card-pad" style={{ paddingBottom: 18 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <span className="mono" style={{ fontSize: 11, color: "#2997ff" }}>{proj.index} / {proj.date}</span>
                        <span className="tag-chip" style={{ color: "#ffffff" }}>{proj.impact}</span>
                      </div>
                      <h3 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 8px", letterSpacing: "-0.015em" }}>{proj.title}</h3>
                      <p style={{ fontSize: 13.5, color: "#a1a1aa", lineHeight: 1.58, margin: 0 }}>{proj.desc}</p>
                    </div>
                  </div>

                  <div style={{ padding: "14px 26px 20px", borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    {proj.liveUrl ? (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="apple-blue-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Live Project <ArrowUpRight size={14} />
                      </a>
                    ) : (
                      <span className="mono" style={{ fontSize: 11, color: "#71717a" }}>Details</span>
                    )}
                    <span className="plus-circle" aria-hidden="true"><Plus size={15} /></span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Skills */}
        <section id="skills" className="section-band">
          <div className="container-xl">
            <div className="section-header reveal">
              <div>
                <p className="eyebrow">Stack</p>
                <h2 className="section-title titanium-text">What I work with.</h2>
              </div>
              <p className="section-sub">
                Production experience across JavaScript, Next.js, Node, FastAPI, PostgreSQL, GCP, Docker, and XCode.
              </p>
            </div>

            <div className="grid-3">
              {SKILL_GROUPS.map((g, idx) => (
                <article key={g.title} className={`bento-card card-pad reveal ${idx % 3 === 1 ? "reveal-delay-1" : idx % 3 === 2 ? "reveal-delay-2" : ""}`}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                    <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>{g.title}</h3>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} style={{ width: 7, height: 7, borderRadius: "50%", background: n <= g.dots ? "#2997ff" : "rgba(255,255,255,0.14)" }} />
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {g.items.map((item) => <span key={item} className="tag-chip">{item}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Credentials & Resume */}
        <section id="credentials" className="section-band alt">
          <div className="container-xl" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="section-header reveal" style={{ marginBottom: 20 }}>
              <div>
                <p className="eyebrow">Background</p>
                <h2 className="section-title titanium-text">Education &amp; credentials.</h2>
              </div>
            </div>

            <div className="bento-grid-12">
              <article className="bento-card col-5 card-pad reveal" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <GraduationCap size={20} color="#d4d4d8" style={{ marginBottom: 18 }} />
                  <p className="eyebrow">Degree</p>
                  <h3 style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.32, margin: "0 0 8px" }}>{EDUCATION.degree}</h3>
                  <p style={{ fontSize: 14, color: "#d4d4d8", margin: "0 0 4px" }}>{EDUCATION.institution}</p>
                  <p style={{ fontSize: 12, color: "#71717a", margin: 0 }}>{EDUCATION.location}</p>
                </div>
                <div style={{ marginTop: 22, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 12, color: "#71717a" }}>
                  Data Structures · OOPs · Databases · Software Systems
                </div>
              </article>

              <article className="bento-card col-7 card-pad reveal reveal-delay-1">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <p className="eyebrow" style={{ marginBottom: 4 }}>Certifications</p>
                    <h3 style={{ fontSize: 21, fontWeight: 600, margin: 0 }}>Verified courses &amp; awards</h3>
                  </div>
                  <Award size={20} color="#d4d4d8" />
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  {CERTIFICATES.map((cert) => (
                    <div key={cert.title} style={{ padding: 15, borderRadius: 14, background: "#09090b", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div className="mono" style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.1em", color: "#71717a", marginBottom: 4 }}>{cert.issuer}</div>
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{cert.title}</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 12, padding: 14, borderRadius: 14, background: "#09090b", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 10 }}>
                  <Trophy size={16} color="#e4e4e7" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: "#a1a1aa" }}>
                    <strong style={{ color: "#ffffff" }}>NK-Learnicare Winner</strong> — BB-8 Robotics Showcase
                  </span>
                </div>
              </article>
            </div>

            <article className="bento-card card-pad reveal" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
              <div>
                <div className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <FileText size={13} /> Resume
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Need the PDF copy?</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <a href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" className="pill-btn primary lg">
                  <span>Open Resume</span>
                  <ArrowUpRight size={15} />
                </a>
                <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" className="pill-btn lg">
                  <Github size={15} />
                  <span>GitHub</span>
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* 8. Contact */}
        <section id="contact" className="section-band">
          <div className="container-xl">
            <div className="bento-grid-12" style={{ alignItems: "start" }}>
              <div className="col-5 reveal" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <p className="eyebrow">Contact</p>
                  <h2 className="section-title titanium-text" style={{ marginBottom: 14 }}>Start a conversation.</h2>
                  <p className="section-sub">
                    Hiring for a Full-Stack, Backend, or iOS role? Send a message here—you&apos;ll get an automatic confirmation right away.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="bento-card" style={{ padding: 15, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div className="mono" style={{ fontSize: 10, textTransform: "uppercase", color: "#71717a" }}>Email</div>
                      <a href={`mailto:${PROFILE.email}`} className="link-glide" style={{ fontSize: 14, fontWeight: 500 }}>{PROFILE.email}</a>
                    </div>
                    <button type="button" className="pill-btn" onClick={() => copyText(PROFILE.email)}>Copy</button>
                  </div>
                  <div className="bento-card" style={{ padding: 15, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div className="mono" style={{ fontSize: 10, textTransform: "uppercase", color: "#71717a" }}>Phone</div>
                      <a href={`tel:${PROFILE.phone}`} className="link-glide" style={{ fontSize: 14, fontWeight: 500 }}>{PROFILE.phone}</a>
                    </div>
                    <button type="button" className="pill-btn" onClick={() => copyText(PROFILE.phone)}>Copy</button>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="social-icon-btn"><LinkedInIcon size={17} /></a>
                  <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className="social-icon-btn"><GitHubIcon size={18} /></a>
                  <a href={PROFILE.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="social-icon-btn"><InstagramIcon size={17} /></a>
                  <a href={PROFILE.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="social-icon-btn"><FacebookIcon size={18} /></a>
                </div>
              </div>

              <div className="col-7 bento-card card-pad reveal reveal-delay-1">
                {!contactDone ? (
                  <form onSubmit={handleContactSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }} noValidate>
                    <input
                      type="text"
                      name="website"
                      value={contact.website}
                      onChange={(e) => setContact({ ...contact, website: e.target.value })}
                      tabIndex={-1}
                      autoComplete="off"
                      style={{ position: "absolute", left: "-9999px", opacity: 0, pointerEvents: "none" }}
                      aria-hidden="true"
                    />
                    <div className="grid-2" style={{ gap: 12 }}>
                      <div>
                        <label htmlFor="c-first" style={{ display: "block", fontSize: 12, color: "#a1a1aa", marginBottom: 6 }}>First Name *</label>
                        <input id="c-first" className="apple-input" value={contact.firstName} onChange={(e) => setContact({ ...contact, firstName: e.target.value })} placeholder="Alex" required />
                      </div>
                      <div>
                        <label htmlFor="c-last" style={{ display: "block", fontSize: 12, color: "#a1a1aa", marginBottom: 6 }}>Last Name *</label>
                        <input id="c-last" className="apple-input" value={contact.lastName} onChange={(e) => setContact({ ...contact, lastName: e.target.value })} placeholder="Rivera" required />
                      </div>
                    </div>

                    <div className="grid-2" style={{ gap: 12 }}>
                      <div>
                        <label htmlFor="c-email" style={{ display: "block", fontSize: 12, color: "#a1a1aa", marginBottom: 6 }}>Email Address *</label>
                        <input id="c-email" type="email" className="apple-input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="alex@company.com" required />
                      </div>
                      <div>
                        <label htmlFor="c-phone" style={{ display: "block", fontSize: 12, color: "#a1a1aa", marginBottom: 6 }}>Phone No.</label>
                        <input id="c-phone" type="tel" className="apple-input" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="+91 98765 43210" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-msg" style={{ display: "block", fontSize: 12, color: "#a1a1aa", marginBottom: 6 }}>Message *</label>
                      <textarea id="c-msg" rows={4} className="apple-input" style={{ resize: "none" }} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} placeholder="Share role details, timeline, or what you're building..." required />
                    </div>

                    {contactErr && <div style={{ fontSize: 12.5, color: "#f87171" }}>{contactErr}</div>}

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                      <button type="submit" disabled={sending} className="pill-btn primary lg">
                        {sending ? "Sending..." : "Send Message"}
                      </button>
                      <span className="mono" style={{ fontSize: 11, color: "#71717a" }}>POST /api/contact</span>
                    </div>
                  </form>
                ) : (
                  <div style={{ textAlign: "center", padding: "24px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.1)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={22} />
                    </div>
                    <h3 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Message Sent</h3>
                    <p style={{ fontSize: 14, color: "#a1a1aa", maxWidth: 420, margin: 0 }}>{contactStatusMsg}</p>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => {
                        setContact({ firstName: "", lastName: "", email: "", phone: "", message: "", website: "" });
                        setContactDone(false);
                      }}
                    >
                      Send Another Message
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Consistent Scroll-Reveal & Link Glide Transitions + Larger Logo */}
      <footer className="footer-band">
        <div className="container-xl reveal" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20, fontSize: 12.5, color: "#71717a" }}>
          <a href="#overview" aria-label="Back to top" style={{ display: "inline-flex", alignItems: "center" }}>
            <img src="/images/logo.png" alt="Siddharth Chaudhary" className="footer-logo" />
          </a>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="social-icon-btn"><LinkedInIcon size={16} /></a>
            <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className="social-icon-btn"><GitHubIcon size={17} /></a>
            <a href={PROFILE.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="social-icon-btn"><InstagramIcon size={16} /></a>
            <a href={PROFILE.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="social-icon-btn"><FacebookIcon size={17} /></a>
            <span className="mono" style={{ fontSize: 11.5, marginLeft: 8 }}>© {new Date().getFullYear()} Siddharth Chaudhary</span>
          </div>
        </div>
      </footer>

      {/* Project Spring Sheet Modal */}
      {activeProject && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setSelectedProjIdx(-1); }}>
          <div className="sheet-panel card-pad" style={{ display: "flex", flexDirection: "column", gap: 20, position: "relative" }}>
            <button type="button" aria-label="Close" onClick={() => setSelectedProjIdx(-1)} style={{ position: "absolute", top: 20, right: 20, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.08)", color: "#fff", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <X size={16} />
            </button>
            <div>
              <p className="eyebrow">{activeProject.index} / {activeProject.date}</p>
              <h3 style={{ fontSize: 26, fontWeight: 600, margin: "0 0 6px", paddingRight: 36 }}>{activeProject.title}</h3>
              <p style={{ fontSize: 14.5, color: "#a1a1aa", margin: 0 }}>{activeProject.subtitle}</p>
            </div>
            <p style={{ fontSize: 14.5, color: "#d4d4d8", lineHeight: 1.65, margin: 0 }}>{activeProject.desc}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <span className="tag-chip" style={{ color: "#ffffff", borderColor: "rgba(255,255,255,0.28)" }}>Impact: {activeProject.impact}</span>
              {activeProject.tags.map((t) => <span key={t} className="tag-chip">{t}</span>)}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="pill-btn" onClick={() => setSelectedProjIdx((i) => (i - 1 + PROJECTS.length) % PROJECTS.length)}><ChevronLeft size={14} /> Prev</button>
                <button type="button" className="pill-btn" onClick={() => setSelectedProjIdx((i) => (i + 1) % PROJECTS.length)}>Next <ChevronRight size={14} /></button>
              </div>
              {activeProject.liveUrl && (
                  <a href={activeProject.liveUrl} target="_blank" rel="noopener noreferrer" className="pill-btn" style={{ borderColor: "rgba(41,151,255,0.45)", color: "#2997ff" }}>
                    Open Live Site <ArrowUpRight size={14} />
                  </a>
                )}
                <button
                type="button"
                className="pill-btn primary"
                onClick={() => {
                  const title = activeProject.title;
                  setSelectedProjIdx(-1);
                  setContact((prev) => ({ ...prev, message: `Hi Siddharth, I'd like to discuss ${title}.` }));
                  setContactDone(false);
                  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Ask About This Build
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apple Titanium Micro-Dot BB-8 Hologram Agent */}
      <BB8HologramAgent soundEnabled={true} onCopy={copyText} />
    </div>
  );
}
