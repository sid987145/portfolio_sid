import { NextResponse } from "next/server";
import { handleBB8Chat } from "../../../lib/bb8Service";
import { extractClientIp, readBoundedJson } from "../../../lib/rateLimit";

export const runtime = "nodejs";

export async function POST(request) {
  const parsed = await readBoundedJson(request, 16384);
  if (parsed.error) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = extractClientIp(request.headers);
  const result = await handleBB8Chat({
    message: parsed.data.message,
    history: parsed.data.history,
    clientIp
  });

  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" }
  });
}
