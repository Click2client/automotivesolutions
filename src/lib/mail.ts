import "server-only";

import { site } from "@/config/site";
import { env, isMailConfigured } from "@/lib/env";

const SMTP2GO_ENDPOINT = "https://api.smtp2go.com/v3/email/send";

type Smtp2GoSendResponse = {
  data?: {
    succeeded?: number;
    failed?: number;
    error?: string;
  };
};

export type ContactMessage = {
  name: string;
  phone: string;
  message: string;
};

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "send_failed" };

export async function sendContactEmail(
  input: ContactMessage,
): Promise<SendResult> {
  if (!isMailConfigured()) return { ok: false, reason: "not_configured" };

  const safeName = input.name.replace(/[\r\n]+/g, " ").slice(0, 80);
  const text = [
    `Website: ${site.name}`,
    `Naam: ${input.name}`,
    `Telefoon: ${input.phone}`,
    "",
    input.message || "-",
  ].join("\n");

  try {
    const response = await fetch(SMTP2GO_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Smtp2go-Api-Key": env.SMTP2GO_API_KEY,
      },
      body: JSON.stringify({
        sender: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        subject: `Terugbelverzoek via ${site.name}: ${safeName}`,
        text_body: text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) return { ok: false, reason: "send_failed" };

    const body = (await response.json()) as Smtp2GoSendResponse;
    const data = body.data;
    if (
      !data ||
      data.error ||
      (data.failed ?? 0) > 0 ||
      (data.succeeded ?? 0) < 1
    ) {
      return { ok: false, reason: "send_failed" };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "send_failed" };
  }
}

export function contactFallback(): string {
  return `${site.contact.email} of ${site.contact.phoneDisplay}`;
}
