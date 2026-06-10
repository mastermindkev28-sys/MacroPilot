"use client";

import { useCallback, useEffect, useState } from "react";
import { WeightEntry } from "@/lib/types";
import { todayStr } from "@/lib/date";

function WeightChart({ entries }: { entries: WeightEntry[] }) {
  if (entries.length < 2) return null;

  const w = 600;
  const h = 200;
  const pad = 30;
  const weights = entries.map((e) => e.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;

  const points = entries.map((e, i) => {
    const x = pad + (i / (entries.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (e.weight - min) / range) * (h - pad * 2);
    return { x, y };
  });
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <text x={pad - 4} y={pad + 4} textAnchor="end" fontSize="11" className="fill-slate-400">
        {max}
      </text>
      <text x={pad - 4} y={h - pad + 4} textAnchor="end" fontSize="11" className="fill-slate-400">
        {min}
      </text>
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#e2e8f0" />
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#e2e8f0" />
      <path d={path} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#0284c7" />
      ))}
    </svg>
  );
}

export default function WeightPage() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [date, setDate] = useState(todayStr());
  const [weight, setWeight] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    return fetch("/api/weights")
      .then((r) => r.json())
      .then(setEntries);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    const v = Number(weight);
    if (!Number.isFinite(v) || v <= 0) return;
    setSaving(true);
    await fetch("/api/weights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, weight: v }),
    });
    setSaving(false);
    setWeight("");
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/weights/${id}`, { method: "DELETE" });
    load();
  }

  const latest = entries[entries.length - 1];
  const first = entries[0];
  const change = latest && first ? latest.weight - first.weight : 0;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Weight</h1>

      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="text-sm font-medium">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Weight</span>
          <input
            type="number"
            min="0"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 175.5"
            className="mt-1 block w-32 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>
        <button
          onClick={add}
          disabled={saving || !weight}
          className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2"
        >
          {saving ? "Saving…" : "Log weight"}
        </button>
      </div>

      {entries.length >= 2 && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex justify-between items-baseline mb-3">
            <h2 className="font-semibold">Progress</h2>
            <span
              className={`text-sm font-medium ${
                change < 0
                  ? "text-emerald-600"
                  : change > 0
                    ? "text-amber-600"
                    : "text-slate-500"
              }`}
            >
              {change > 0 ? "+" : ""}
              {change.toFixed(1)} since {first.date}
            </span>
          </div>
          <WeightChart entries={entries} />
        </div>
      )}

      <ul className="bg-white rounded-xl shadow-sm divide-y divide-slate-100">
        {entries.length === 0 && (
          <li className="px-4 py-3 text-sm text-slate-400">
            No weigh-ins yet — log your first above.
          </li>
        )}
        {[...entries].reverse().map((e) => (
          <li key={e.id} className="px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm">{e.date}</span>
            <span className="flex items-center gap-3">
              <span className="font-medium">{e.weight}</span>
              <button
                onClick={() => remove(e.id)}
                className="text-slate-300 hover:text-red-500"
                aria-label="Delete weigh-in"
              >
                ✕
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
