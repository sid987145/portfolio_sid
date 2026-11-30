"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Briefcase, Rocket, Cpu, Award, Compass, Mail, X, ArrowUp } from "lucide-react";
import { playBB8Sound } from "../lib/bb8Audio";
import { PROFILE } from "../lib/portfolioData";

const IDLE_LINES = [
  "Tap me to project",
  "Bwee-ooh? Watching you",
  "Open Chat for a Guided Tour",
  "Ask about Reconzo"
];

export default function BB8HologramAgent({ soundEnabled, onCopy }) {
  const widgetRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [holoOpen, setHoloOpen] = useState(false);
  const [bubbleText, setBubbleText] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modelBadge, setModelBadge] = useState("Gemini 3.8 Flash");
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "BB8 Online. Choose any section tile above or ask me anything about Siddharth's resume, projects, or tech stack."
    }
  ]);

  const animRef = useRef({
    holoOpen: false,
    soundEnabled: true,
    spinBoost: 0,
    pulseR: 0,
    pulseAlpha: 0,
    speakingUntil: 0
  });

  useEffect(() => { animRef.current.holoOpen = holoOpen; }, [holoOpen]);
  useEffect(() => { animRef.current.soundEnabled = soundEnabled; }, [soundEnabled]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const showBubble = useCallback((msg) => {
    if (animRef.current.holoOpen) return;
    setBubbleText(msg);
    setTimeout(() => setBubbleText((cur) => (cur === msg ? "" : cur)), 2800);
  }, []);

  const triggerSpeak = useCallback((mood) => {
    animRef.current.speakingUntil = performance.now() + 700;
    playBB8Sound(mood, animRef.current.soundEnabled);
  }, []);

  const openHologram = useCallback(() => {
    setHoloOpen(true);
    setBubbleText("");
    animRef.current.spinBoost = 0.24;
    animRef.current.pulseR = 14;
    animRef.current.pulseAlpha = 0.9;
    triggerSpeak("holo-on");
  }, [triggerSpeak]);

  const closeHologram = useCallback((silent = false) => {
    setHoloOpen(false);
    if (!silent) triggerSpeak("holo-off");
  }, [triggerSpeak]);

  const startGuidedTour = useCallback(() => {
    closeHologram(true);
    const stops = [
      { id: "experience", msg: "Tour 1/4: Reconzo (~47% faster reporting) & ECSO (-40% crashes)" },
      { id: "projects", msg: "Tour 2/4: GeoAtmosphere, SmartClip (<10s), Data-Settle & Tetrix" },
      { id: "skills", msg: "Tour 3/4: MERN, Next.js, FastAPI, PostgreSQL, GCP & Docker" },
      { id: "contact", msg: "Tour 4/4: Send a message directly via Nodemailer" }
    ];
    stops.forEach((st, idx) => {
      setTimeout(() => {
        document.getElementById(st.id)?.scrollIntoView({ behavior: "smooth" });
        animRef.current.spinBoost = 0.24;
        animRef.current.pulseR = 14;
        animRef.current.pulseAlpha = 0.9;
        triggerSpeak(idx === stops.length - 1 ? "happy" : "thinking");
        showBubble(st.msg);
      }, idx * 2700);
    });
  }, [closeHologram, showBubble, triggerSpeak]);

  const askGemini = useCallback(async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", text: trimmed };
    const nextHistory = [...messages, userMsg].slice(-6);
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    animRef.current.spinBoost = 0.16;
    triggerSpeak("thinking");

    try {
      const res = await fetch("/api/bb8-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: nextHistory })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "API error");
      setModelBadge(data.liveGemini ? data.model : "Grounded Local Mode");
      setMessages((prev) => [...prev, { role: "model", text: data.reply, section: data.suggestedSection || null }]);
      triggerSpeak("happy");
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Unable to reach /api/bb8-chat right now. Ensure Next.js server is running with GEMINI_API_KEY in .env.local." }
      ]);
      triggerSpeak("happy");
    } finally {
      setLoading(false);
    }
  }, [loading, messages, triggerSpeak]);

  const handleTileChoice = (action) => {
    if (action === "tour") { startGuidedTour(); return; }
    if (action === "contact") {
      onCopy(PROFILE.email);
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      triggerSpeak("happy");
      return;
    }
    const prompts = {
      experience: "Summarize Siddharth's experience at Reconzo and ECSO Global.",
      projects: "Highlight GeoAtmosphere, SmartClip, Data-Settle, and Tetrix.",
      skills: "What is Siddharth's full-stack and cloud tech stack?",
      credentials: "What are Siddharth's education, certificates, and awards?"
    };
    document.getElementById(action)?.scrollIntoView({ behavior: "smooth" });
    askGemini(prompts[action]);
  };

  useEffect(() => {
    const widget = widgetRef.current;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!widget || !wrap || !canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const bodyDots = [];
    const N = 320;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const isPanel =
        Math.abs(Math.abs(x) - 0.84) < 0.09 ||
        Math.abs(Math.abs(y) - 0.84) < 0.09 ||
        Math.abs(Math.abs(z) - 0.84) < 0.09;
      bodyDots.push({ x, y, z, isPanel });
    }

    const headDots = [];
    for (let row = 0; row <= 6; row++) {
      const lat = (row / 6) * (Math.PI / 2);
      const ringR = Math.cos(lat);
      const count = Math.max(1, Math.round(ringR * 24));
      for (let j = 0; j < count; j++) {
        const lon = (j / count) * Math.PI * 2;
        headDots.push({ x: Math.cos(lon) * ringR, y: -Math.sin(lat), z: Math.sin(lon) * ringR, isPanel: row === 1 || row === 4 });
      }
    }

    let rotX = 0.2, rotY = 0, targetLookX = 0, targetLookY = 0, smoothLookX = 0, smoothLookY = 0;
    let targetDriftX = 0, targetDriftY = 0, driftX = 0, driftY = 0;
    let lastScrollY = window.scrollY || 0, scrollVel = 0;
    let lastActivity = performance.now(), isIdleWatching = false, lastIdleChirp = 0, blinkAmount = 0;

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(110, Math.round(rect.width * dpr));
      canvas.height = Math.max(110, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onMouseMove(e) {
      lastActivity = performance.now();
      isIdleWatching = false;
      const rect = wrap.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      targetLookX = Math.max(-1, Math.min(1, dx / Math.max(220, window.innerWidth * 0.35)));
      targetLookY = Math.max(-1, Math.min(1, dy / Math.max(220, window.innerHeight * 0.35)));
      if (!animRef.current.holoOpen) {
        const pull = Math.min(1, dist / 520);
        targetDriftX = Math.max(-42, Math.min(10, (dx / dist) * 32 * pull));
        targetDriftY = Math.max(-42, Math.min(10, (dy / dist) * 26 * pull));
      } else {
        targetDriftX = 0;
        targetDriftY = 0;
      }
    }

    function onScroll() {
      lastActivity = performance.now();
      isIdleWatching = false;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    resize();

    let rafId = null;
    function draw(now) {
      const w = wrap.clientWidth || 146;
      const h = wrap.clientHeight || 156;
      ctx.clearRect(0, 0, w, h);

      const curScroll = window.scrollY || 0;
      const sDelta = curScroll - lastScrollY;
      lastScrollY = curScroll;
      scrollVel = scrollVel * 0.86 + sDelta * 0.0048;

      const isHolo = animRef.current.holoOpen;
      const isSpeaking = now < animRef.current.speakingUntil;

      if (isHolo) {
        targetLookX = -0.22;
        targetLookY = -0.55;
        targetDriftX = 0;
        targetDriftY = 0;
        blinkAmount = 0;
      } else if (now - lastActivity > 1800) {
        if (!isIdleWatching) {
          isIdleWatching = true;
          if (now - lastIdleChirp > 6500) {
            lastIdleChirp = now;
            triggerSpeak("idle");
            showBubble(IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)]);
          }
        }
        targetLookX = Math.sin(now * 0.0022) * 0.14;
        targetLookY = -0.05 + Math.cos(now * 0.0018) * 0.06;
        targetDriftX = 0;
        targetDriftY = 0;
        const bc = now % 3200;
        blinkAmount = bc > 2960 && bc < 3120 ? 1 : 0;
      } else {
        blinkAmount = 0;
      }

      smoothLookX += (targetLookX - smoothLookX) * 0.11;
      smoothLookY += (targetLookY - smoothLookY) * 0.11;
      driftX += (targetDriftX - driftX) * 0.06;
      driftY += (targetDriftY - driftY) * 0.06;

      const scrollFloat = isHolo ? 0 : Math.max(-16, Math.min(16, -scrollVel * 42));
      widget.style.transform = `translate3d(${driftX.toFixed(1)}px, ${(driftY + scrollFloat).toFixed(1)}px, 0)`;

      rotX += 0.003 + scrollVel + (targetDriftY - driftY) * 0.004;
      rotY += 0.0065 + animRef.current.spinBoost + (targetDriftX - driftX) * 0.005;
      animRef.current.spinBoost *= 0.92;

      const cx = w * 0.5, cy = h * 0.62, bodyR = Math.min(w, h) * 0.28;
      const bob = Math.sin(now * 0.0032) * 2.4;

      const halo = ctx.createRadialGradient(cx, cy + bob, bodyR * 0.2, cx, cy + bob, bodyR * 1.85);
      halo.addColorStop(0, isHolo ? "rgba(56,189,248,0.34)" : "rgba(255,255,255,0.12)");
      halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy + bob, bodyR * 1.85, 0, Math.PI * 2);
      ctx.fill();

      if (animRef.current.pulseAlpha > 0.02 || isSpeaking) {
        if (isSpeaking && animRef.current.pulseAlpha < 0.22) {
          animRef.current.pulseR = bodyR * 0.95;
          animRef.current.pulseAlpha = 0.6;
        }
        animRef.current.pulseR += 2.5;
        animRef.current.pulseAlpha *= 0.91;
        ctx.fillStyle = "#38bdf8";
        ctx.globalAlpha = Math.max(0, animRef.current.pulseAlpha);
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * Math.PI * 2 + now * 0.003;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * animRef.current.pulseR, cy + bob + Math.sin(a) * animRef.current.pulseR, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      const pts = bodyDots.map((d) => {
        const x1 = d.x * cosY - d.z * sinY;
        const z1 = d.x * sinY + d.z * cosY;
        const y2 = d.y * cosX - z1 * sinX;
        const z2 = d.y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2, isPanel: d.isPanel };
      });
      pts.sort((a, b) => a.z - b.z);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const depth = (p.z + 1) * 0.5;
        ctx.fillStyle = p.isPanel ? "#38bdf8" : "#e4e4e7";
        ctx.globalAlpha = 0.16 + depth * 0.84;
        ctx.beginPath();
        ctx.arc(cx + p.x * bodyR, cy + bob + p.y * bodyR, (p.isPanel ? 1.3 : 0.94) * (0.45 + depth * 0.72), 0, Math.PI * 2);
        ctx.fill();
      }

      const speakBob = isSpeaking ? Math.sin(now * 0.04) * 2.0 : 0;
      const headTilt = smoothLookX * 0.34;
      const headCx = cx + Math.sin(headTilt) * (bodyR * 0.94);
      const headCy = cy + bob + speakBob - Math.cos(headTilt) * (bodyR * 1.06) + smoothLookY * 4;
      const headR = bodyR * 0.55;
      const hCos = Math.cos(smoothLookX * 0.72), hSin = Math.sin(smoothLookX * 0.72);

      ctx.fillStyle = "#e4e4e7";
      ctx.globalAlpha = 0.78;
      for (let a = 1; a <= 4; a++) {
        ctx.beginPath();
        ctx.arc(headCx - headR * 0.24 + headTilt * 5, headCy - headR - a * 3.5, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let a = 1; a <= 2; a++) {
        ctx.beginPath();
        ctx.arc(headCx - headR * 0.04 + headTilt * 5, headCy - headR - a * 3.2, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < headDots.length; i++) {
        const hd = headDots[i];
        const hx = hd.x * hCos - hd.z * hSin;
        const hz = hd.x * hSin + hd.z * hCos;
        const depth = (hz + 1) * 0.5;
        ctx.fillStyle = hd.isPanel ? "#38bdf8" : "#e4e4e7";
        ctx.globalAlpha = 0.18 + depth * 0.82;
        ctx.beginPath();
        ctx.arc(headCx + hx * headR, headCy + hd.y * headR * 0.92, (hd.isPanel ? 1.18 : 0.88) * (0.5 + depth * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }

      const eyeX = headCx + smoothLookX * (headR * 0.45);
      const eyeY = headCy - headR * 0.42 + smoothLookY * 3.2;

      if (isHolo) {
        const flare = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY - 18, 42);
        flare.addColorStop(0, "rgba(255,255,255,0.95)");
        flare.addColorStop(0.28, "rgba(56,189,248,0.68)");
        flare.addColorStop(1, "transparent");
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY - 6, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(eyeX, eyeY);
      ctx.scale(1, blinkAmount > 0.5 ? 0.16 : 1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = isHolo ? "#ffffff" : "#09090b";
      ctx.beginPath();
      ctx.arc(0, 0, isHolo ? 5.6 : 4.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = isHolo ? 2.2 : 1.4;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1.2, -1.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(eyeX + 8.5, eyeY + 3.5, 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    }

    rafId = window.requestAnimationFrame(draw);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [showBubble, triggerSpeak]);

  return (
    <div className="sphero-widget" ref={widgetRef} aria-label="Interactive BB-8 Hologram Agent">
      {holoOpen && (
        <>
          <div className="holo-panel" role="dialog" aria-label="BB-8 Hologram Projection">
            <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(56,189,248,0.25)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(56,189,248,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#38bdf8", boxShadow: "0 0 10px #38bdf8" }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: "#e0f2fe", letterSpacing: "0.04em" }}>
                    BB-8 
                  </div>
                  <div style={{ fontSize: 10, color: "#7dd3fc" }}>
                    {loading ? "Processing with AI" : "Tap any tile or ask a question"}
                  </div>
                </div>
              </div>
              <button type="button" aria-label="Close Hologram" onClick={() => closeHologram(false)} style={{ width: 28, height: 28, borderRadius: "50%", background: "transparent", border: "none", color: "#7dd3fc", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={15} />
              </button>
            </div>

            <div className="holo-choice-grid">
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("experience")}><Briefcase size={14} color="#38bdf8" /> Experience</button>
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("projects")}><Rocket size={14} color="#38bdf8" /> Projects</button>
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("skills")}><Cpu size={14} color="#38bdf8" /> Tech Stack</button>
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("credentials")}><Award size={14} color="#38bdf8" /> Credentials</button>
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("tour")}><Compass size={14} color="#38bdf8" /> Guided Tour</button>
              <button type="button" className="holo-choice" onClick={() => handleTileChoice("contact")}><Mail size={14} color="#38bdf8" /> Resume &amp; Contact</button>
            </div>

            <div className="holo-messages">
              {messages.map((m, i) => (
                <div key={i} className={`holo-msg ${m.role === "user" ? "user" : "agent"}`}>
                  <div>{m.text}</div>
                  {m.section && (
                    <button
                      type="button"
                      onClick={() => document.getElementById(m.section)?.scrollIntoView({ behavior: "smooth" })}
                      style={{ marginTop: 6, background: "none", border: "none", padding: 0, color: "#38bdf8", fontSize: 11, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
                    >
                      Jump to {m.section} →
                    </button>
                  )}
                </div>
              ))}
              {loading && <div className="holo-msg agent">Bup-bup-bwee... thinking...</div>}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = input;
                setInput("");
                askGemini(q);
              }}
              style={{ padding: 12, borderTop: "1px solid rgba(56,189,248,0.2)", display: "flex", gap: 8, background: "rgba(0,0,0,0.35)" }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask BB-8 about Reconzo, SmartClip, skills..."
                style={{ flex: 1, background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.25)", borderRadius: 9999, padding: "8px 14px", fontSize: 12, color: "#e0f2fe", outline: "none" }}
              />
              <button type="submit" disabled={loading} aria-label="Send" style={{ width: 34, height: 34, borderRadius: "50%", background: "#38bdf8", color: "#09090b", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                <ArrowUp size={16} />
              </button>
            </form>
          </div>

          <div className="holo-beam-wrap" aria-hidden="true">
            <svg viewBox="0 0 380 64" style={{ width: "100%", height: "100%", overflow: "visible" }} preserveAspectRatio="none">
              <defs>
                <linearGradient id="nextHoloBeam" x1="0.82" y1="1" x2="0.5" y2="0">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.72" />
                  <stop offset="48%" stopColor="#0284c7" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="306,64 16,0 364,0" fill="url(#nextHoloBeam)" />
              <polygon points="306,64 110,0 326,0" fill="url(#nextHoloBeam)" opacity="0.65" />
              <circle cx="306" cy="60" r="6" fill="#ffffff" opacity="0.9" />
              <circle cx="306" cy="60" r="14" fill="#38bdf8" opacity="0.38" />
            </svg>
          </div>
        </>
      )}

      {!holoOpen && bubbleText && <div className="sphero-bubble">{bubbleText}</div>}

      <div className="sphero-launcher">
        <div
          className="sphero-canvas-wrap"
          ref={wrapRef}
          onClick={() => (holoOpen ? closeHologram(false) : openHologram())}
          title="Tap BB-8 to project Hologram"
        >
          <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
        </div>
        <button type="button" className="ask-bb8-pill" onClick={() => (holoOpen ? closeHologram(false) : openHologram())}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#38bdf8" }} />
          <span>{holoOpen ? "Close Chat" : "Open Chat"}</span>
        </button>
      </div>
    </div>
  );
}
