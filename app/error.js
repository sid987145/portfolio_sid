"use client";

export default function GlobalError({ reset }) {
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", background: "#000", color: "#f4f4f5" }}>
      <p className="eyebrow">Application Notice</p>
      <h1 className="section-title titanium-text" style={{ marginBottom: 14 }}>Something went wrong.</h1>
      <p className="section-sub" style={{ marginBottom: 24 }}>An unexpected display issue occurred. You can reload the page cleanly below.</p>
      <button type="button" onClick={() => reset()} className="pill-btn primary lg">Try Again</button>
    </main>
  );
}
