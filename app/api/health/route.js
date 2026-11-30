import { NextResponse } from "next/server";
import { DEFAULT_MODEL } from "../../../lib/bb8Service";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here"),
      smtpConfigured: Boolean(process.env.SMTP_PASS && process.env.SMTP_PASS !== "your_gmail_app_password_here")
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
