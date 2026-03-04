"use client";
import { Card } from "@/components/shared/Card";
import { HourlyBucket } from "@/lib/types";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { formatTokens, formatCost } from "@/lib/utils";

function interpolateColor(value: number, max: number): string {
  if (max === 0 || value === 0) return "#f1f5f9"; // slate-100
  const ratio = Math.min(value / max, 1);
  // White → light indigo → deep indigo
  const r = Math.round(241 - ratio * (241 - 79));
  const g = Math.round(245 - ratio * (245 - 70));
  const b = Math.round(249 - ratio * (249 - 229));
  return `rgb(${r},${g},${b})`;
}

export function UsageHeatmap({ hourly }: { hourly: HourlyBucket[] }) {
  const maxTokens = Math.max(...hourly.map((b) => b.totalTokens), 1);

  const cellW = 28;
  const cellH = 24;
  const labelW = 36;
  const labelH = 20;
  const gap = 2;
  const svgW = labelW + 24 * (cellW + gap);
  const svgH = labelH + 7 * (cellH + gap);

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Usage Heatmap (Hour x Day)
      </h3>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full"
          style={{ minWidth: 700 }}
        >
          {/* Hour labels */}
          {Array.from({ length: 24 }, (_, h) => (
            <text
              key={`h-${h}`}
              x={labelW + h * (cellW + gap) + cellW / 2}
              y={12}
              textAnchor="middle"
              fontSize="8"
              fill="#94a3b8"
            >
              {h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`}
            </text>
          ))}
          {/* Day labels + cells */}
          {DAYS_OF_WEEK.map((day, dow) => (
            <g key={day}>
              <text
                x={0}
                y={labelH + dow * (cellH + gap) + cellH / 2 + 4}
                fontSize="9"
                fill="#64748b"
              >
                {day}
              </text>
              {Array.from({ length: 24 }, (_, h) => {
                const bucket = hourly.find(
                  (b) => b.dayOfWeek === dow && b.hour === h
                );
                const tokens = bucket?.totalTokens ?? 0;
                const cost = bucket?.estimatedCost ?? 0;
                const msgs = bucket?.messageCount ?? 0;
                return (
                  <g key={`${dow}-${h}`}>
                    <rect
                      x={labelW + h * (cellW + gap)}
                      y={labelH + dow * (cellH + gap)}
                      width={cellW}
                      height={cellH}
                      rx={3}
                      fill={interpolateColor(tokens, maxTokens)}
                      stroke="#e2e8f0"
                      strokeWidth="0.5"
                    >
                      <title>
                        {`${day} ${h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`}: ${formatTokens(tokens)} tokens, ${formatCost(cost)}, ${msgs} msgs`}
                      </title>
                    </rect>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <div
            key={ratio}
            className="w-4 h-4 rounded"
            style={{
              backgroundColor: interpolateColor(ratio * maxTokens, maxTokens),
            }}
          />
        ))}
        <span>More</span>
      </div>
    </Card>
  );
}
