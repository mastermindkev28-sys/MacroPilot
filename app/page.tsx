"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DiaryEntry, Goals, MEALS, entryMacros } from "@/lib/types";
import { todayStr } from "@/lib/date";
import CalorieRing from "@/components/CalorieRing";
import MacroBar from "@/components/MacroBar";

export default function Dashboard() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [goals, setGoals] = useState<Goals | null>(null);
  const date = todayStr();

  const load = useCallback(() => {
    return Promise.all([
      fetch(`/api/diary?date=${date}`).then((r) => r.json()),
      fetch("/api/goals").then((r) => r.json()),
    ]).then(([d, g]) => {
      setEntries(d);
      setGoals(g);
    });
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  if (!goals) {
    return <p className="text-slate-400">Loading…</p>;
  }

  const totals = entries.reduce(
    (acc, e) => {
      const m = entryMacros(e);
      acc.calories += m.calories;
      acc.protein += m.protein;
      acc.carbs += m.carbs;
      acc.fat += m.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const byMeal = Object.fromEntries(
    MEALS.map((m) => [
      m,
      entries
        .filter((e) => e.meal === m)
        .reduce((s, e) => s + entryMacros(e).calories, 0),
    ])
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Today</h1>

      <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col sm:flex-row items-center gap-8">
        <CalorieRing consumed={totals.calories} goal={goals.calories} />
        <div className="flex-1 w-full space-y-4">
          <div className="text-sm text-slate-500">
            Goal {Math.round(goals.calories).toLocaleString()} kcal − Food{" "}
            {Math.round(totals.calories).toLocaleString()} kcal
          </div>
          <MacroBar
            label="Protein"
            value={totals.protein}
            goal={goals.protein}
            color="bg-emerald-500"
          />
          <MacroBar
            label="Carbs"
            value={totals.carbs}
            goal={goals.carbs}
            color="bg-amber-500"
          />
          <MacroBar
            label="Fat"
            value={totals.fat}
            goal={goals.fat}
            color="bg-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {MEALS.map((m) => (
          <Link
            key={m}
            href="/diary"
            className="bg-white rounded-xl shadow-sm p-4 hover:shadow transition-shadow"
          >
            <div className="text-sm text-slate-500 capitalize">{m}</div>
            <div className="text-xl font-semibold">
              {Math.round(byMeal[m]).toLocaleString()}
              <span className="text-sm font-normal text-slate-400"> kcal</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex gap-3">
        <Link
          href="/diary"
          className="bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg px-5 py-2.5"
        >
          Open diary
        </Link>
        <Link
          href="/goals"
          className="bg-white hover:bg-slate-50 text-slate-700 font-medium rounded-lg px-5 py-2.5 shadow-sm"
        >
          Edit goals
        </Link>
      </div>
    </div>
  );
}
