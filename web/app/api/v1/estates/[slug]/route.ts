import type { NextRequest } from "next/server";
import { getDb } from "@/lib/server/db/client";
import { findEstate } from "@/lib/server/estates";

/** GET /api/v1/estates/{slug} */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/v1/estates/[slug]">) {
  const { slug } = await ctx.params;
  try {
    const estate = await findEstate(await getDb(), slug);
    if (!estate) {
      return Response.json({ error: { code: "not_found", message: "Estate not found." } }, { status: 404 });
    }
    return Response.json(estate, { headers: { "cache-control": "public, max-age=300" } });
  } catch (err) {
    console.error(`[kairos] Estate lookup failed: ${err instanceof Error ? err.name : "Error"}`);
    return Response.json(
      { error: { code: "unavailable", message: "Estates are not available right now." } },
      { status: 503 },
    );
  }
}
