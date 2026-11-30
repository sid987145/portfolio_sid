import nodemailer from "nodemailer";
import { checkRateLimit } from "./rateLimit.js";

const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_REQ = 5;

export function sanitizeHeaderField(val, maxLen = 100) {
  return String(val || "")
    .replace(/[\r\n\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeBodyText(val, maxLen = 2000) {
  return String(val || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function validateContactPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request payload." };
  }
  const firstName = sanitizeHeaderField(body?.firstName, 60);
  const lastName = sanitizeHeaderField(body?.lastName, 60);
  const email = sanitizeHeaderField(body?.email, 120);
  const phone = sanitizeHeaderField(body?.phone, 24);
  const message = sanitizeBodyText(body?.message, 2000);
  const honeypot = sanitizeHeaderField(body?.website, 100);

  if (honeypot) {
    return { isBot: true };
  }
  if (!firstName || !lastName || !email || !message) {
    return { error: "First name, last name, email, and message are required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please provide a valid email address." };
  }
  if (phone && !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
    return { error: "Please provide a valid phone number." };
  }

  return { data: { firstName, lastName, email, phone, message } };
}

export async function processContactSubmission({
  payload,
  clientIp = "local",
  env = process.env,
  transporterImpl = null
}) {
  if (!checkRateLimit(`contact:${clientIp}`, CONTACT_MAX_REQ, CONTACT_WINDOW_MS)) {
    return { status: 429, body: { code: 429, message: "Too many messages sent. Please try again in a few minutes." } };
  }

  const checked = validateContactPayload(payload);
  if (checked.isBot) {
    // Silently accept honeypot traps without sending email
    return { status: 200, body: { code: 200, message: "Message received." } };
  }
  if (checked.error) {
    return { status: 400, body: { code: 400, message: checked.error } };
  }

  const { firstName, lastName, email, phone, message } = checked.data;
  const smtpUser = (env.SMTP_USER || "testsid73@gmail.com").trim();
  const smtpPass = (env.SMTP_PASS || "").trim();
  const toEmail = (env.CONTACT_TO_EMAIL || "sid987145@gmail.com").trim();
  const smtpService = (env.SMTP_SERVICE || "Gmail").trim();

  if (!transporterImpl && (!smtpPass || smtpPass === "your_gmail_app_password_here")) {
    return {
      status: 503,
      body: {
        code: 503,
        message: "Email service is not configured yet. Add SMTP_PASS in .env.local or use the direct email link."
      }
    };
  }

  const transporter =
    transporterImpl ||
    nodemailer.createTransport({
      service: smtpService,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

  const ownerMail = {
    from: smtpUser,
    to: toEmail,
    replyTo: email,
    subject: `New Contact Form Submission from ${firstName} ${lastName}`,
    text: [
      "Hey Siddharth, someone reached out via your portfolio:",
      "",
      `Name: ${firstName} ${lastName}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      "",
      "Message:",
      message
    ].join("\n")
  };

  const confirmationMail = {
    from: smtpUser,
    to: email,
    subject: "Confirmation of Your Contact Form Submission",
    text: [
      `Hi ${firstName} ${lastName},`,
      "",
      "Thank you for reaching out. I have received your message and will get back to you as soon as possible.",
      "",
      "Best regards,",
      "Siddharth Chaudhary"
    ].join("\n")
  };

  try {
    await transporter.sendMail(ownerMail);
  } catch (err) {
    return { status: 500, body: { code: 500, message: "Failed to deliver message. Please try again later." } };
  }

  try {
    await transporter.sendMail(confirmationMail);
  } catch (err) {
    // Primary email succeeded even if visitor auto-reply fails
    return {
      status: 200,
      body: { code: 200, message: "Message delivered to Siddharth (confirmation email delayed)." }
    };
  }

  return {
    status: 200,
    body: { code: 200, message: "Message sent successfully and confirmation email sent!" }
  };
}
