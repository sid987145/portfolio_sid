const buckets = new Map();
const MAX_BUCKETS = 2000;

export function checkRateLimit(key, maxRequests, windowMs) {
  const safeKey = String(key || "unknown").slice(0, 80);
  const now = Date.now();

  if (buckets.size >= MAX_BUCKETS && !buckets.has(safeKey)) {
    for (const [k, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) buckets.delete(k);
    }
    if (buckets.size >= MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) buckets.delete(oldestKey);
    }
  }

  const hits = (buckets.get(safeKey) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    buckets.set(safeKey, hits);
    return false;
  }
  hits.push(now);
  buckets.set(safeKey, hits);
  return true;
}

export function resetRateLimits() {
  buckets.clear();
}

export function getBucketCount() {
  return buckets.size;
}

export function extractClientIp(headers) {
  const fwd = headers?.get?.("x-forwarded-for") || headers?.["x-forwarded-for"] || "";
  const real = headers?.get?.("x-real-ip") || headers?.["x-real-ip"] || "";
  return String(fwd || real || "local").split(",")[0].trim().slice(0, 64);
}

export async function readBoundedJson(request, maxBytes = 16384) {
  const contentLength = Number(request.headers?.get?.("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { error: "Payload too large.", status: 413 };
  }

  let raw;
  try {
    raw = await request.text();
  } catch (e) {
    return { error: "Unable to read request body.", status: 400 };
  }

  if (Buffer.byteLength(raw || "", "utf8") > maxBytes) {
    return { error: "Payload too large.", status: 413 };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw || "{}");
  } catch (e) {
    return { error: "Invalid JSON payload.", status: 400 };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: "JSON body must be an object.", status: 400 };
  }

  return { data: parsed };
}
