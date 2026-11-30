import assert from "node:assert";
import { handleBB8Chat, sanitizeText, DEFAULT_MODEL } from "../lib/bb8Service.js";
import { processContactSubmission, sanitizeHeaderField } from "../lib/contactService.js";
import { resetRateLimits } from "../lib/rateLimit.js";

async function run() {
  let passed = 0;

  // 1. Gemini 3.8 Flash default model & sanitization
  assert.strictEqual(DEFAULT_MODEL, "gemini-3.8-flash");
  assert.strictEqual(sanitizeText("  hi\x00\nworld ", 50), "hi world");
  passed++;

  // 2. BB-8 Chat grounded fallback when API key missing
  resetRateLimits();
  const fb = await handleBB8Chat({ message: "Reconzo experience?", clientIp: "1.1.1.1", env: {} });
  assert.strictEqual(fb.status, 200);
  assert.strictEqual(fb.body.liveGemini, false);
  assert.ok(fb.body.reply.includes("47%"));
  passed++;

  // 3. BB-8 Chat live Gemini 3.8 Flash payload & x-goog-api-key header verification
  let hitUrl = "", hitHeaders = null;
  const mockFetch = async (url, opts) => {
    hitUrl = url;
    hitHeaders = opts.headers;
    return {
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "SmartClip exports 500MB videos in under 10s." }] } }] })
    };
  };
  const live = await handleBB8Chat({
    message: "Tell me about SmartClip",
    clientIp: "1.1.1.2",
    fetchImpl: mockFetch,
    env: { GEMINI_API_KEY: "secret_key_xyz", GEMINI_MODEL: "gemini-3.8-flash" }
  });
  assert.strictEqual(live.status, 200);
  assert.strictEqual(live.body.liveGemini, true);
  assert.strictEqual(hitUrl, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent");
  assert.strictEqual(hitHeaders["x-goog-api-key"], "secret_key_xyz");
  passed++;

  // 4. Contact Service — SMTP header-injection stripping
  assert.strictEqual(sanitizeHeaderField("Alex\r\nBcc: evil@attacker.com"), "Alex Bcc: evil@attacker.com");
  passed++;

  // 5. Contact Service — Honeypot bot trap silently returns 200 without sending email
  resetRateLimits();
  let sentCount = 0;
  const mockTransporter = {
    sendMail: async (mail) => {
      sentCount++;
      return { response: `250 OK ${mail.to}` };
    }
  };
  const botRes = await processContactSubmission({
    payload: { firstName: "Bot", lastName: "Spam", email: "bot@spam.com", message: "buy now", website: "http://spam.link" },
    clientIp: "2.2.2.1",
    transporterImpl: mockTransporter
  });
  assert.strictEqual(botRes.status, 200);
  assert.strictEqual(sentCount, 0, "Honeypot must NOT trigger sendMail");
  passed++;

  // 6. Contact Service — Sends BOTH owner notification AND visitor confirmation email
  const sentEmails = [];
  const captureTransporter = {
    sendMail: async (mail) => {
      sentEmails.push(mail);
      return { response: "250 OK" };
    }
  };
  const okRes = await processContactSubmission({
    payload: { firstName: "Jane", lastName: "Doe", email: "jane@company.com", phone: "9876543210", message: "Interested in interviewing you." },
    clientIp: "2.2.2.2",
    env: { SMTP_USER: "testsid73@gmail.com", SMTP_PASS: "app_pass_mock", CONTACT_TO_EMAIL: "sid987145@gmail.com" },
    transporterImpl: captureTransporter
  });
  assert.strictEqual(okRes.status, 200);
  assert.strictEqual(sentEmails.length, 2, "Must send owner email + confirmation email");
  assert.strictEqual(sentEmails[0].to, "sid987145@gmail.com");
  assert.strictEqual(sentEmails[0].replyTo, "jane@company.com");
  assert.strictEqual(sentEmails[1].to, "jane@company.com");
  assert.ok(sentEmails[1].subject.includes("Confirmation"));
  passed++;

  // 7. Contact Service — Validation & Rate Limiting (5 req / 10 min)
  const badRes = await processContactSubmission({
    payload: { firstName: "Jane", lastName: "Doe", email: "not-an-email", message: "Hello" },
    clientIp: "2.2.2.3",
    transporterImpl: captureTransporter
  });
  assert.strictEqual(badRes.status, 400);

  resetRateLimits();
  for (let i = 0; i < 5; i++) {
    const r = await processContactSubmission({
      payload: { firstName: "A", lastName: "B", email: "a@b.com", message: "Hi" },
      clientIp: "2.2.2.99",
      transporterImpl: captureTransporter
    });
    assert.strictEqual(r.status, 200);
  }
  const throttled = await processContactSubmission({
    payload: { firstName: "A", lastName: "B", email: "a@b.com", message: "Hi" },
    clientIp: "2.2.2.99",
    transporterImpl: captureTransporter
  });
  assert.strictEqual(throttled.status, 429, "6th contact submission in 10 min must be rate-limited");
  passed++;

  console.log(`ALL ${passed} NEXT.JS FULL-STACK SERVICE & SECURITY TESTS PASSED!`);
}

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
