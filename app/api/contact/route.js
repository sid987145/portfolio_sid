import { NextResponse } from "next/server";
import { processContactSubmission } from "../../../lib/contactService";
import { extractClientIp, readBoundedJson } from "../../../lib/rateLimit";

export const runtime = "nodejs";

export async function POST(request) {
  const parsed = await readBoundedJson(request, 16384);
  if (parsed.error) {
    return NextResponse.json(
      { code: parsed.status, message: parsed.error },
      { status: parsed.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = extractClientIp(request.headers);
  const result = await processContactSubmission({ payload: parsed.data, clientIp });
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" }
  });
}
