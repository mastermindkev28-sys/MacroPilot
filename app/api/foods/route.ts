import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";

  const foods = q
    ? db
        .prepare(
          `SELECT * FROM foods
           WHERE name LIKE ? COLLATE NOCASE OR brand LIKE ? COLLATE NOCASE
           ORDER BY is_custom DESC, name LIMIT 50`
        )
        .all(`%${q}%`, `%${q}%`)
    : db.prepare(`SELECT * FROM foods ORDER BY is_custom DESC, name LIMIT 50`).all();

  return NextResponse.json(foods);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO foods (name, brand, serving_size, serving_unit, calories, protein, carbs, fat, is_custom)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      name,
      body.brand ? String(body.brand).trim() : null,
      Number(body.serving_size) || 1,
      String(body.serving_unit ?? "serving").trim() || "serving",
      Math.max(0, Number(body.calories) || 0),
      Math.max(0, Number(body.protein) || 0),
      Math.max(0, Number(body.carbs) || 0),
      Math.max(0, Number(body.fat) || 0)
    );

  const food = db
    .prepare("SELECT * FROM foods WHERE id = ?")
    .get(result.lastInsertRowid);
  return NextResponse.json(food, { status: 201 });
}
