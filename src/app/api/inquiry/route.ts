import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { validateInquiry, type Inquiry } from "@/lib/inquiry";

/**
 * Inquiry delivery. Configure ONE of these in Vercel (Project Settings > Environment Variables):
 *
 *   Resend (email):  RESEND_API_KEY, INQUIRY_TO_EMAIL, INQUIRY_FROM_EMAIL
 *                    INQUIRY_FROM_EMAIL must be on a domain verified in Resend,
 *                    e.g. "OLIK <inquiries@yourdomain.com>".
 *   Webhook:         INQUIRY_WEBHOOK_URL  (Formspree, Make, Zapier, Slack workflow, your own API)
 *
 * Without either, the endpoint answers 503 and the form says so. It never pretends to send.
 */

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(data: Inquiry) {
  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Type of shoot", data.shootType],
    ["Location", data.location || "Not specified"],
    ["Estimated budget", data.budget || "Not specified"],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`;
  const html = `<table cellpadding="6" style="font-family:Helvetica,Arial,sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td style="color:#777">${k}</td><td>${escape(v)}</td></tr>`)
    .join("")}</table><p style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;white-space:pre-wrap">${escape(data.message)}</p>`;
  return { text, html, subject: `New inquiry: ${data.shootType} for ${data.name}` };
}

async function deliver(data: Inquiry): Promise<"sent" | "not_configured" | "failed"> {
  const { RESEND_API_KEY, INQUIRY_TO_EMAIL, INQUIRY_FROM_EMAIL, INQUIRY_WEBHOOK_URL } = process.env;
  const message = render(data);

  if (RESEND_API_KEY && INQUIRY_TO_EMAIL && INQUIRY_FROM_EMAIL) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: INQUIRY_FROM_EMAIL,
        to: INQUIRY_TO_EMAIL.split(",").map((s) => s.trim()),
        reply_to: data.email,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Inquiry delivery via Resend failed", res.status, await res.text().catch(() => ""));
    return res.ok ? "sent" : "failed";
  }

  if (INQUIRY_WEBHOOK_URL) {
    const res = await fetch(INQUIRY_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, subject: message.subject, text: message.text, source: site.brand }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Inquiry delivery via webhook failed", res.status);
    return res.ok ? "sent" : "failed";
  }

  return "not_configured";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  // Honeypot and time trap: bots fill hidden fields and submit instantly.
  const startedAt = Number(body.startedAt);
  if (body.company || (Number.isFinite(startedAt) && Date.now() - startedAt < 2500)) {
    return NextResponse.json({ ok: false, error: "rejected" }, { status: 400 });
  }

  const { data, errors, valid } = validateInquiry(body);
  if (!valid) return NextResponse.json({ ok: false, error: "validation", errors }, { status: 422 });

  try {
    const result = await deliver(data);
    if (result === "sent") return NextResponse.json({ ok: true });
    if (result === "not_configured") {
      return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  } catch (error) {
    console.error("Inquiry delivery error", error);
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
