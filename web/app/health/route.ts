import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/lib/server/db/client";

/** GET /health: the app is up and the database answers. */
export async function GET() {
  await connection();
  try {
    await (await getDb()).execute(sql`SELECT 1`);
    return Response.json({ status: "ok", database: "ok" }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json(
      { status: "degraded", database: "unreachable" },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
