import nodemailer from "nodemailer";

export type BookingNotice = {
  requestId: string;
  fullName: string;
  phoneE164: string;
  estateName: string | null;
  preferredDate: string; // YYYY-MM-DD
};

export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST);
}

function prettyDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function buildBookingEmail(notice: BookingNotice) {
  const to = process.env.BOOKING_NOTIFY_EMAIL || process.env.KAIROS_EMAIL || "Kairosrealtydevelopment@gmail.com";
  return {
    from: process.env.MAIL_FROM || to,
    to,
    subject: `Inspection request for ${prettyDate(notice.preferredDate)}`,
    text: [
      "A visitor asked to inspect land through the website.",
      "",
      `Name: ${notice.fullName}`,
      `Phone: ${notice.phoneE164}`,
      `Estate: ${notice.estateName ?? "Show me both"}`,
      `Preferred day: ${prettyDate(notice.preferredDate)}`,
      `Reference: ${notice.requestId}`,
      "",
      "Please call to confirm the time and meeting point.",
    ].join("\n"),
  };
}

/** Sends the company email. Throws on failure; the caller logs it. */
export async function sendBookingEmail(notice: BookingNotice): Promise<void> {
  const port = Number(process.env.SMTP_PORT ?? 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD ?? "" }
      : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail(buildBookingEmail(notice));
}
