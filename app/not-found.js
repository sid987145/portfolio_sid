import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", background: "#000", color: "#f4f4f5" }}>
      <p className="eyebrow">404 · Not Found</p>
      <h1 className="section-title titanium-text" style={{ marginBottom: 14 }}>This page doesn&apos;t exist.</h1>
      <p className="section-sub" style={{ marginBottom: 24 }}>Head back to Siddharth Chaudhary&apos;s portfolio overview.</p>
      <Link href="/" className="pill-btn primary lg">Return Home</Link>
    </main>
  );
}
