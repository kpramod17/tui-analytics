"use client";
import { Card } from "@/components/shared/Card";
import { TokenBreakdown } from "@/lib/types";
import { MODEL_COLORS, MODEL_SHORT_NAMES } from "@/lib/constants";
import { formatCost } from "@/lib/utils";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

export function ModelBreakdown({
  byModel,
}: {
  byModel: Record<string, TokenBreakdown>;
}) {
  const data = Object.entries(byModel)
    .map(([model, b]) => ({
      name: MODEL_SHORT_NAMES[model] || model,
      model,
      value: b.estimatedCost,
      messages: b.messageCount,
      costPerMsg: b.messageCount > 0 ? b.estimatedCost / b.messageCount : 0,
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Model Cost Share
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            innerRadius={55}
            paddingAngle={2}
          >
            {data.map((d) => (
              <Cell
                key={d.model}
                fill={MODEL_COLORS[d.model] || "#94a3b8"}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatCost(Number(value))}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-2 mt-2">
        {data.map((d) => (
          <div
            key={d.model}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: MODEL_COLORS[d.model] || "#94a3b8",
                }}
              />
              <span className="text-slate-700">{d.name}</span>
            </div>
            <div className="text-right">
              <span className="font-mono text-slate-600">
                {formatCost(d.value)}
              </span>
              <span className="text-slate-400 ml-2">
                ({Math.round((d.value / total) * 100)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
