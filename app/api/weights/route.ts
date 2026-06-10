import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET() {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM weights ORDER BY date").all();
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const date = String(body.date ?? "");
  const weight = Number(body.weight);
  if (!DATE_RE.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (!Number.isFinite(weight) || weight <= 0) {
    return NextResponse.json({ error: "Invalid weight" }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO weights (date, weight) VALUES (?, ?)
     ON CONFLICT(date) DO UPDATE SET weight = excluded.weight`
  ).run(date, weight);
  const row = db.prepare("SELECT * FROM weights WHERE date = ?").get(date);
  return NextResponse.json(row, { status: 201 });
}
