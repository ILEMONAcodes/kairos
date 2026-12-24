import { isIP } from "node:net";

/**
 * The visitor's IP address, read only from headers our own infrastructure sets.
 *
 * - CLIENT_IP_HEADER: a header the hosting edge always overwrites, such as
 *   "x-real-ip" (Vercel) or "cf-connecting-ip" (Cloudflare).
 * - Otherwise X-Forwarded-For, counting TRUSTED_PROXY_HOPS entries from the
 *   right. Entries further left are supplied by the client and can be forged.
 */
export function clientIp(headers: Headers): string | null {
  const platformHeader = process.env.CLIENT_IP_HEADER?.trim().toLowerCase();
  if (platformHeader) {
    const value = headers.get(platformHeader)?.trim();
    if (value && isIP(value)) return value;
  }
  const forwarded = headers.get("x-forwarded-for");
  if (!forwarded) return null;
  const parts = forwarded
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "1", 10) || 1);
  const candidate = parts[Math.max(0, parts.length - hops)];
  return candidate && isIP(candidate) ? candidate : null;
}
