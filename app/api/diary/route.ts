import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { Food, MEALS } from "@/lib/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface EntryRow extends Food {
  entry_id: number;
  date: string;
  meal: string;
  servings: number;
}

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? "";
  if (!DATE_RE.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT d.id AS entry_id, d.date, d.meal, d.servings, f.*
       FROM diary_entries d JOIN foods f ON f.id = d.food_id
       WHERE d.date = ? ORDER BY d.id`
    )
    .all(date) as EntryRow[];

  const entries = rows.map((r) => ({
    id: r.entry_id,
    date: r.date,
    meal: r.meal,
    food_id: r.id,
    servings: r.servings,
    food: {
      id: r.id,
      name: r.name,
      brand: r.brand,
      serving_size: r.serving_size,
      serving_unit: r.serving_unit,
      calories: r.calories,
      protein: r.protein,
      carbs: r.carbs,
      fat: r.fat,
      is_custom: r.is_custom,
    },
  }));

  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const date = String(body.date ?? "");
  const meal = String(body.meal ?? "");
  const foodId = Number(body.food_id);
  const servings = Number(body.servings);

  if (!DATE_RE.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (!MEALS.includes(meal as (typeof MEALS)[number])) {
    return NextResponse.json({ error: "Invalid meal" }, { status: 400 });
  }
  if (!Number.isFinite(servings) || servings <= 0) {
    return NextResponse.json({ error: "Invalid servings" }, { status: 400 });
  }

  const db = getDb();
  const food = db.prepare("SELECT id FROM foods WHERE id = ?").get(foodId);
  if (!food) {
    return NextResponse.json({ error: "Food not found" }, { status: 404 });
  }

  const result = db
    .prepare(
      `INSERT INTO diary_entries (date, meal, food_id, servings) VALUES (?, ?, ?, ?)`
    )
    .run(date, meal, foodId, servings);

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
