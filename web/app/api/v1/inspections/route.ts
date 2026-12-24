import { after, type NextRequest } from "next/server";
import { isApiError, type ApiError } from "@/lib/booking";
import { createInspection, type BookingOutcome } from "@/lib/server/bookings";
import { clientIp } from "@/lib/server/client-ip";
import { getDb } from "@/lib/server/db/client";

/*
 * POST /api/v1/inspections
 * JSON from the booking form, or a plain form post when JavaScript is off.
 * Returns 201 with the request id and nothing else about the visitor.
 */

function errorOutcome(status: number, code: string, message: string): BookingOutcome {
  return { ok: false, status, body: { error: { code, message } } };
}

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Not a browser form or fetch; the rate limit still applies.
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const allowed = new Set<string>();
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (host) allowed.add(host);
  try {
    if (process.env.SITE_URL) allowed.add(new URL(process.env.SITE_URL).host);
  } catch {
    // Ignore a malformed SITE_URL.
  }
  return allowed.has(originHost);
}

async function readBody(req: NextRequest, isForm: boolean): Promise<unknown> {
  if (!isForm) return req.json();
  const form = await req.formData();
  return Object.fromEntries(
    ["full_name", "phone", "estate", "preferred_date", "website"].map((k) => [k, String(form.get(k) ?? "")]),
  );
}

function jsonResponse(outcome: BookingOutcome): Response {
  const headers: Record<string, string> = { "cache-control": "no-store" };
  if (outcome.ok) return Response.json({ id: outcome.id }, { status: 201, headers });
  if (outcome.retryAfter) headers["retry-after"] = String(outcome.retryAfter);
  return Response.json(outcome.body, { status: outcome.status, headers });
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A plain page for browsers without JavaScript. */
function htmlResponse(outcome: BookingOutcome): Response {
  const ok = outcome.ok;
  const title = ok ? "Inspection requested" : "Your request was not sent";
  const body: ApiError | null = ok ? null : outcome.body;
  const lines = ok
    ? ["We will call you to confirm the time and meeting point."]
    : isApiError(body)
      ? [body.error.message, ...Object.values(body.error.fields ?? {}).filter((v): v is string => !!v)]
      : [];
  const html = `<!doctype html><html lang="en-NG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Kairos Realty</title></head>
<body style="margin:0;font:17px/1.6 system-ui,sans-serif;color:#2B3350;background:#E5BB63">
<main style="max-width:560px;margin:56px auto;padding:40px;border-radius:40px;background:#fff">
<h1 style="margin:0 0 12px;color:#022276;font-size:36px;line-height:1.1">${title}</h1>
${lines.map((l) => `<p style="margin:0 0 12px">${escapeHtml(l)}</p>`).join("")}
<p style="margin:24px 0 0"><a href="/${ok ? "" : "#inspection"}" style="color:#022276;font-weight:700">${ok ? "Back to the homepage" : "Go back to the form"}</a></p>
</main></body></html>`;
  return new Response(html, {
    status: ok ? 200 : outcome.status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  const type = req.headers.get("content-type") ?? "";
  const isForm = type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data");
  const respond = isForm ? htmlResponse : jsonResponse;

  if (!sameOrigin(req)) return respond(errorOutcome(403, "forbidden", "Request refused."));

  let payload: unknown;
  try {
    payload = await readBody(req, isForm);
  } catch {
    return respond(errorOutcome(400, "bad_request", "The request could not be read."));
  }

  try {
    const outcome = await createInspection(payload, {
      db: await getDb(),
      ip: clientIp(req.headers),
      defer: (task) => after(task),
    });
    return respond(outcome);
  } catch (err) {
    // Type only: the request holds a name and phone number.
    console.error(`[kairos] Booking failed: ${err instanceof Error ? err.name : "Error"}`);
    return respond(
      errorOutcome(500, "internal_error", "Your request was not sent. Please try again in a moment."),
    );
  }
}
