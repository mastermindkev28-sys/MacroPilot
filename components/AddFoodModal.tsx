"use client";

import { useEffect, useState } from "react";
import { Food, Meal } from "@/lib/types";

export default function AddFoodModal({
  meal,
  date,
  onClose,
  onAdded,
}: {
  meal: Meal;
  date: string;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Food[]>([]);
  const [selected, setSelected] = useState<Food | null>(null);
  const [servings, setServings] = useState("1");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/foods?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        setResults(await res.json());
      } catch {
        // aborted or network error; keep previous results
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query]);

  async function add() {
    if (!selected) return;
    const n = Number(servings);
    if (!Number.isFinite(n) || n <= 0) return;
    setSaving(true);
    await fetch("/api/diary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, meal, food_id: selected.id, servings: n }),
    });
    setSaving(false);
    onAdded();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 pt-16"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-semibold text-lg capitalize">Add food to {meal}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {!selected ? (
          <>
            <div className="p-4 pb-2">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search foods…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <ul className="overflow-y-auto px-4 pb-4 divide-y divide-slate-100">
              {loading && results.length === 0 && (
                <li className="py-3 text-slate-400 text-sm">Searching…</li>
              )}
              {!loading && results.length === 0 && (
                <li className="py-3 text-slate-400 text-sm">
                  No foods found. Add one on the Foods page.
                </li>
              )}
              {results.map((f) => (
                <li key={f.id}>
                  <button
                    onClick={() => setSelected(f)}
                    className="w-full text-left py-2.5 hover:bg-slate-50 rounded px-1"
                  >
                    <div className="font-medium text-sm">
                      {f.name}
                      {f.is_custom ? (
                        <span className="ml-2 text-xs text-sky-600 bg-sky-50 rounded px-1.5 py-0.5">
                          custom
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-slate-500">
                      {f.brand ? `${f.brand} · ` : ""}
                      {f.serving_size} {f.serving_unit} · {Math.round(f.calories)} kcal ·
                      P {f.protein}g · C {f.carbs}g · F {f.fat}g
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="p-4 space-y-4">
            <div>
              <div className="font-medium">{selected.name}</div>
              <div className="text-sm text-slate-500">
                Per {selected.serving_size} {selected.serving_unit}:{" "}
                {Math.round(selected.calories)} kcal · P {selected.protein}g · C{" "}
                {selected.carbs}g · F {selected.fat}g
              </div>
            </div>
            <label className="block">
              <span className="text-sm font-medium">Number of servings</span>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                className="mt-1 w-32 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </label>
            <div className="text-sm text-slate-600">
              ={" "}
              <span className="font-semibold">
                {Math.round(selected.calories * (Number(servings) || 0))} kcal
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={add}
                disabled={saving}
                className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2"
              >
                {saving ? "Adding…" : "Add to diary"}
              </button>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-600 hover:text-slate-900 px-3 py-2"
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
