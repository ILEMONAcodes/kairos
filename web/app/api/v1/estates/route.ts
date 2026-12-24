import type { NextRequest } from "next/server";
import { getDb } from "@/lib/server/db/client";
import { listEstates } from "@/lib/server/estates";

/** GET /api/v1/estates, with an optional ?status=selling or ?status=sold_out filter. */
export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status");
  if (status !== null && status !== "selling" && status !== "sold_out") {
    return Response.json(
      {
        error: {
          code: "validation_error",
          message: "Check the highlighted fields.",
          fields: { status: "Use selling or sold_out" },
        },
      },
      { status: 422 },
    );
  }
  try {
    const data = await listEstates(await getDb(), status ?? undefined);
    return Response.json({ data }, { headers: { "cache-control": "public, max-age=300" } });
  } catch (err) {
    console.error(`[kairos] Estate list failed: ${err instanceof Error ? err.name : "Error"}`);
    return Response.json(
      { error: { code: "unavailable", message: "Estates are not available right now." } },
      { status: 503 },
    );
  }
}
