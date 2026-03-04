"use client";
import { Card } from "@/components/shared/Card";
import { TokenBreakdown } from "@/lib/types";
import { MODEL_SHORT_NAMES } from "@/lib/constants";
import { formatTokens, formatPercent } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export function CacheEfficiency({
  byModel,
}: {
  byModel: Record<string, TokenBreakdown>;
}) {
  const data = Object.entries(byModel)
    .map(([model, b]) => {
      const totalInput =
        b.inputTokens + b.cacheCreateTokens + b.cacheReadTokens;
      return {
        name: MODEL_SHORT_NAMES[model] || model,
        "Fresh Input": b.inputTokens,
        "Cache Write": b.cacheCreateTokens,
        "Cache Read": b.cacheReadTokens,
        hitRate: totalInput > 0 ? b.cacheReadTokens / totalInput : 0,
      };
    })
    .filter(
      (d) =>
        d["Fresh Input"] + d["Cache Write"] + d["Cache Read"] > 0
    );

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Cache Efficiency by Model
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} layout="vertical">
          <XAxis
            type="number"
            fontSize={10}
            tick={{ fill: "#94a3b8" }}
            tickFormatter={(v) => formatTokens(v)}
          />
          <YAxis
            type="category"
            dataKey="name"
            fontSize={11}
            tick={{ fill: "#64748b" }}
            width={60}
          />
          <Tooltip
            formatter={(value) => formatTokens(Number(value))}
          />
          <Legend />
          <Bar
            dataKey="Cache Read"
            stackId="a"
            fill="#10b981"
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="Cache Write"
            stackId="a"
            fill="#f59e0b"
          />
          <Bar
            dataKey="Fresh Input"
            stackId="a"
            fill="#ef4444"
            radius={[0, 3, 3, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-3 text-xs text-slate-500">
        {data.map((d) => (
          <span key={d.name}>
            {d.name}: {formatPercent(d.hitRate)} cache hit
          </span>
        ))}
      </div>
    </Card>
  );
}
