import { NextResponse } from "next/server";
import { siteStats, listPeople } from "../../../lib/db";

export const runtime = "nodejs";

/** قراءة: أرقام الموقع المجمّعة + آخر اسم اتضاف */
export async function GET() {
  const s = await siteStats();
  const latest = (await listPeople({ status: "approved" }))[0];
  return NextResponse.json({
    ...s,
    latest: latest ? { id: latest.id, name: latest.name, url: `/p/${latest.id}` } : null
  });
}
