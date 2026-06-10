import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const goals = db
    .prepare("SELECT calories, protein, carbs, fat FROM goals WHERE id = 1")
    .get();
  return NextResponse.json(goals);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const fields = ["calories", "protein", "carbs", "fat"] as const;
  const values: Record<string, number> = {};
  for (const f of fields) {
    const v = Number(body[f]);
    if (!Number.isFinite(v) || v < 0) {
      return NextResponse.json({ error: `Invalid ${f}` }, { status: 400 });
    }
    values[f] = v;
  }

  const db = getDb();
  db.prepare(
    "UPDATE goals SET calories = ?, protein = ?, carbs = ?, fat = ? WHERE id = 1"
  ).run(values.calories, values.protein, values.carbs, values.fat);
  return NextResponse.json(values);
}
