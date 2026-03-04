"use client";
import { Card } from "@/components/shared/Card";
import { WeeklyPacing } from "@/lib/types";
import { formatTokens } from "@/lib/utils";
import { clamp } from "@/lib/utils";

export function UsageGauge({ pacing }: { pacing: WeeklyPacing }) {
  const { used, limit, daysRemaining, projected } = pacing;

  if (limit === 0) {
    return (
      <Card>
        <h3 className="text-sm font-medium text-slate-500 mb-4">
          Weekly Usage
        </h3>
        <div className="flex flex-col items-center py-8">
          <svg viewBox="0 0 200 120" className="w-48 h-28">
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="16"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-slate-400 text-sm mt-2">
            Configure weekly limit in Settings
          </p>
          <p className="text-lg font-mono font-semibold mt-1">
            {formatTokens(used)} used this week
          </p>
        </div>
      </Card>
    );
  }

  const pct = clamp(used / limit, 0, 1.2);
  const angle = pct * 180;
  // Arc from -90deg to +90deg (semicircle)
  const startAngle = -90;
  const endAngle = startAngle + Math.min(angle, 180);
  const r = 80;
  const cx = 100;
  const cy = 100;

  const toXY = (a: number) => ({
    x: cx + r * Math.cos((a * Math.PI) / 180),
    y: cy + r * Math.sin((a * Math.PI) / 180),
  });

  const start = toXY(startAngle);
  const end = toXY(endAngle);
  const largeArc = angle > 180 ? 1 : 0;

  const color =
    pct > 0.9
      ? "#f43f5e"
      : pct > 0.75
        ? "#f59e0b"
        : "#10b981";

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Weekly Usage vs Limit
      </h3>
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 200 120" className="w-48 h-28">
          {/* Background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Progress arc */}
          {angle > 0 && (
            <path
              d={`M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`}
              fill="none"
              stroke={color}
              strokeWidth="16"
              strokeLinecap="round"
            />
          )}
          {/* Center text */}
          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            className="text-2xl font-bold"
            fill={color}
            fontSize="24"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {Math.round(pct * 100)}%
          </text>
        </svg>
        <p className="text-sm text-slate-600 font-mono">
          {formatTokens(used)} / {formatTokens(limit)}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          {daysRemaining} day{daysRemaining !== 1 ? "s" : ""} remaining
          {projected > 0 &&
            ` · Projected: ${formatTokens(projected)}`}
        </p>
      </div>
    </Card>
  );
}
