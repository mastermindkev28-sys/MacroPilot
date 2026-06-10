"use client";

import { useEffect, useState } from "react";

const FIELDS = [
  ["calories", "Daily calories (kcal)"],
  ["protein", "Protein (g)"],
  ["carbs", "Carbs (g)"],
  ["fat", "Fat (g)"],
] as const;

type FieldKey = (typeof FIELDS)[number][0];

export default function GoalsPage() {
  const [form, setForm] = useState<Record<FieldKey, string> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/goals")
      .then((r) => r.json())
      .then((g) =>
        setForm({
          calories: String(g.calories),
          protein: String(g.protein),
          carbs: String(g.carbs),
          fat: String(g.fat),
        })
      );
  }, []);

  if (!form) return <p className="text-slate-400">Loading…</p>;

  const macroCals =
    (Number(form.protein) || 0) * 4 +
    (Number(form.carbs) || 0) * 4 +
    (Number(form.fat) || 0) * 9;

  async function save() {
    setError("");
    setSaved(false);
    setSaving(true);
    const res = await fetch("/api/goals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to save");
      return;
    }
    setSaved(true);
  }

  return (
    <div className="space-y-5 max-w-md">
      <h1 className="text-2xl font-bold">Daily Goals</h1>

      <div className="bg-white rounded-xl shadow-sm p-5 space-y-4">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="block">
            <span className="text-sm font-medium">{label}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={form[key]}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, [key]: e.target.value });
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
        ))}

        <p className="text-sm text-slate-500">
          Macros add up to{" "}
          <span className="font-medium text-slate-700">
            {Math.round(macroCals).toLocaleString()} kcal
          </span>{" "}
          (protein & carbs ×4, fat ×9)
        </p>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-emerald-600">Goals saved ✓</p>}

        <button
          onClick={save}
          disabled={saving}
          className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2"
        >
          {saving ? "Saving…" : "Save goals"}
        </button>
      </div>
    </div>
  );
}
