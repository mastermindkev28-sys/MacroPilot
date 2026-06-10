export default function MacroBar({
  label,
  value,
  goal,
  unit = "g",
  color,
}: {
  label: string;
  value: number;
  goal: number;
  unit?: string;
  color: string;
}) {
  const pct = goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
  const over = goal > 0 && value > goal;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium">{label}</span>
        <span className={over ? "text-red-600 font-medium" : "text-slate-500"}>
          {Math.round(value)} / {Math.round(goal)} {unit}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${over ? "bg-red-500" : color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
