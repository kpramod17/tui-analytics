"use client";

export function MetricDisplay({
  label,
  value,
  subtitle,
  trend,
  color = "text-slate-900",
}: {
  label: string;
  value: string;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  color?: string;
}) {
  const trendIcon =
    trend === "up" ? "↑" : trend === "down" ? "↓" : "";
  const trendColor =
    trend === "up"
      ? "text-emerald-500"
      : trend === "down"
        ? "text-rose-500"
        : "";

  return (
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`text-2xl font-semibold font-mono ${color}`}>
        {value}
        {trendIcon && (
          <span className={`text-sm ml-1 ${trendColor}`}>{trendIcon}</span>
        )}
      </p>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}
