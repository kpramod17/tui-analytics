"use client";
import { Card } from "@/components/shared/Card";
import { DailyUsage, WeeklyPacing } from "@/lib/types";
import { MODEL_COLORS, MODEL_SHORT_NAMES } from "@/lib/constants";
import { formatCost } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";

export function DailyTimeline({
  daily,
  pacing,
}: {
  daily: DailyUsage[];
  pacing: WeeklyPacing;
}) {
  // Collect all models across all days
  const allModels = new Set<string>();
  for (const d of daily) {
    for (const model of Object.keys(d.byModel)) allModels.add(model);
  }

  const chartData = daily.map((d) => {
    const row: Record<string, string | number> = { date: d.date.slice(5) }; // "MM-DD"
    for (const model of allModels) {
      row[model] = d.byModel[model]?.estimatedCost ?? 0;
    }
    return row;
  });

  const models = Array.from(allModels);

  // Daily budget line (only if configured)
  const dailyBudgetCost =
    pacing.limit > 0 && daily.length > 0
      ? daily.reduce((s, d) => s + d.estimatedCost, 0) /
          daily.length *
          (pacing.dailyBudget / pacing.currentDailyRate || 1)
      : 0;

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Daily Cost Timeline
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <XAxis dataKey="date" fontSize={11} tick={{ fill: "#94a3b8" }} />
          <YAxis
            fontSize={11}
            tick={{ fill: "#94a3b8" }}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCost(Number(value)),
              MODEL_SHORT_NAMES[String(name)] || String(name),
            ]}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Legend
            formatter={(value) => MODEL_SHORT_NAMES[value] || value}
          />
          {models.map((model) => (
            <Bar
              key={model}
              dataKey={model}
              stackId="cost"
              fill={MODEL_COLORS[model] || "#94a3b8"}
              radius={[2, 2, 0, 0]}
            />
          ))}
          {dailyBudgetCost > 0 && (
            <ReferenceLine
              y={dailyBudgetCost}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{ value: "Budget", fill: "#f59e0b", fontSize: 10 }}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
