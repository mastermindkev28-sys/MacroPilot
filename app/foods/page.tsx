"use client";

import { useEffect, useState } from "react";
import { Food } from "@/lib/types";

const EMPTY_FORM = {
  name: "",
  brand: "",
  serving_size: "1",
  serving_unit: "serving",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
};

export default function FoodsPage() {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/foods?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        setFoods(await res.json());
      } catch {
        // aborted
      }
    }, 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query]);

  function set(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function save() {
    setError("");
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/foods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to save");
      return;
    }
    setForm(EMPTY_FORM);
    setShowForm(false);
    setQuery("");
    const refreshed = await fetch("/api/foods?q=").then((r) => r.json());
    setFoods(refreshed);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Foods</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg px-4 py-2 text-sm"
        >
          {showForm ? "Cancel" : "+ Create food"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 space-y-4">
          <h2 className="font-semibold">New custom food</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium">Name *</span>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Homemade Chili"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Brand</span>
              <input
                value={form.brand}
                onChange={(e) => set("brand", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-sm font-medium">Serving size</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.serving_size}
                  onChange={(e) => set("serving_size", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Unit</span>
                <input
                  value={form.serving_unit}
                  onChange={(e) => set("serving_unit", e.target.value)}
                  placeholder="g, cup, bar…"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>
            </div>
            {(
              [
                ["calories", "Calories (kcal) *"],
                ["protein", "Protein (g)"],
                ["carbs", "Carbs (g)"],
                ["fat", "Fat (g)"],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="block">
                <span className="text-sm font-medium">{label}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form[field]}
                  onChange={(e) => set(field, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </label>
            ))}
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            onClick={save}
            disabled={saving}
            className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2"
          >
            {saving ? "Saving…" : "Save food"}
          </button>
        </div>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search the food database…"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500"
      />

      <ul className="bg-white rounded-xl shadow-sm divide-y divide-slate-100">
        {foods.length === 0 && (
          <li className="px-4 py-3 text-sm text-slate-400">No foods found</li>
        )}
        {foods.map((f) => (
          <li key={f.id} className="px-4 py-3">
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
              {f.serving_size} {f.serving_unit} · {Math.round(f.calories)} kcal
              · P {f.protein}g · C {f.carbs}g · F {f.fat}g
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
