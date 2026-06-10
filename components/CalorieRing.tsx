export default function CalorieRing({
  consumed,
  goal,
}: {
  consumed: number;
  goal: number;
}) {
  const remaining = Math.round(goal - consumed);
  const pct = goal > 0 ? Math.min(1, consumed / goal) : 0;
  const r = 70;
  const c = 2 * Math.PI * r;
  const over = remaining < 0;

  return (
    <svg viewBox="0 0 180 180" className="w-44 h-44">
      <circle
        cx="90"
        cy="90"
        r={r}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="14"
      />
      <circle
        cx="90"
        cy="90"
        r={r}
        fill="none"
        stroke={over ? "#ef4444" : "#0284c7"}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 90 90)"
      />
      <text
        x="90"
        y="84"
        textAnchor="middle"
        className="fill-slate-900"
        fontSize="32"
        fontWeight="bold"
      >
        {Math.abs(remaining).toLocaleString()}
      </text>
      <text x="90" y="108" textAnchor="middle" className="fill-slate-500" fontSize="14">
        {over ? "kcal over" : "kcal left"}
      </text>
    </svg>
  );
}
