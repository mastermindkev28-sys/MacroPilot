"use client";

import { useCallback, useEffect, useState } from "react";
import { DiaryEntry, Goals, Meal, MEALS, entryMacros } from "@/lib/types";
import { addDays, dateLabel, todayStr } from "@/lib/date";
import AddFoodModal from "@/components/AddFoodModal";

export default function DiaryPage() {
  const [date, setDate] = useState(todayStr());
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [goals, setGoals] = useState<Goals | null>(null);
  const [adding, setAdding] = useState<Meal | null>(null);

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

  async function remove(id: number) {
    await fetch(`/api/diary/${id}`, { method: "DELETE" });
    load();
  }

  async function updateServings(id: number, servings: number) {
    if (!Number.isFinite(servings) || servings <= 0) return;
    await fetch(`/api/diary/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ servings }),
    });
    load();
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

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Food Diary</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDate(addDays(date, -1))}
            className="bg-white shadow-sm rounded-lg px-3 py-1.5 hover:bg-slate-50"
            aria-label="Previous day"
          >
            ←
          </button>
          <span className="font-medium min-w-32 text-center">
            {dateLabel(date)}
          </span>
          <button
            onClick={() => setDate(addDays(date, 1))}
            className="bg-white shadow-sm rounded-lg px-3 py-1.5 hover:bg-slate-50"
            aria-label="Next day"
          >
            →
          </button>
        </div>
      </div>

      {MEALS.map((meal) => {
        const mealEntries = entries.filter((e) => e.meal === meal);
        const mealCals = mealEntries.reduce(
          (s, e) => s + entryMacros(e).calories,
          0
        );
        return (
          <section key={meal} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h2 className="font-semibold capitalize">{meal}</h2>
              <span className="text-sm text-slate-500">
                {Math.round(mealCals).toLocaleString()} kcal
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {mealEntries.length === 0 && (
                <li className="px-4 py-3 text-sm text-slate-400">
                  No foods logged
                </li>
              )}
              {mealEntries.map((e) => {
                const m = entryMacros(e);
                return (
                  <li
                    key={e.id}
                    className="px-4 py-2.5 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {e.food.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        P {Math.round(m.protein)}g · C {Math.round(m.carbs)}g ·
                        F {Math.round(m.fat)}g
                      </div>
                    </div>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      defaultValue={e.servings}
                      key={`${e.id}-${e.servings}`}
                      onBlur={(ev) => {
                        const v = Number(ev.target.value);
                        if (v !== e.servings) updateServings(e.id, v);
                      }}
                      className="w-16 text-sm rounded border border-slate-300 px-2 py-1 text-right"
                      aria-label="Servings"
                    />
                    <span className="text-xs text-slate-400 w-20 truncate">
                      × {e.food.serving_size} {e.food.serving_unit}
                    </span>
                    <span className="font-medium text-sm w-16 text-right">
                      {Math.round(m.calories)}
                    </span>
                    <button
                      onClick={() => remove(e.id)}
                      className="text-slate-300 hover:text-red-500 px-1"
                      aria-label="Delete entry"
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="px-4 py-2.5 border-t border-slate-100">
              <button
                onClick={() => setAdding(meal)}
                className="text-sky-600 hover:text-sky-800 font-medium text-sm"
              >
                + Add food
              </button>
            </div>
          </section>
        );
      })}

      <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span>
          <span className="text-slate-500">Total:</span>{" "}
          <span className="font-semibold">
            {Math.round(totals.calories).toLocaleString()} kcal
          </span>
          {goals && (
            <span className="text-slate-400">
              {" "}
              / {Math.round(goals.calories).toLocaleString()}
            </span>
          )}
        </span>
        <span className="text-slate-500">
          P <span className="text-slate-900 font-medium">{Math.round(totals.protein)}g</span>
        </span>
        <span className="text-slate-500">
          C <span className="text-slate-900 font-medium">{Math.round(totals.carbs)}g</span>
        </span>
        <span className="text-slate-500">
          F <span className="text-slate-900 font-medium">{Math.round(totals.fat)}g</span>
        </span>
      </div>

      {adding && (
        <AddFoodModal
          meal={adding}
          date={date}
          onClose={() => setAdding(null)}
          onAdded={() => {
            setAdding(null);
            load();
          }}
        />
      )}
    </div>
  );
}
