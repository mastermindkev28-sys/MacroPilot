import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const servings = Number(body.servings);
  if (!Number.isFinite(servings) || servings <= 0) {
    return NextResponse.json({ error: "Invalid servings" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare("UPDATE diary_entries SET servings = ? WHERE id = ?")
    .run(servings, Number(id));
  if (result.changes === 0) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = getDb();
  const result = db
    .prepare("DELETE FROM diary_entries WHERE id = ?")
    .run(Number(id));
  if (result.changes === 0) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
