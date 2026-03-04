"use client";
import { Card } from "@/components/shared/Card";
import { TokenBreakdown } from "@/lib/types";
import { MODEL_COLORS, MODEL_SHORT_NAMES } from "@/lib/constants";
import { formatCost } from "@/lib/utils";

export function CostBreakdown({
  byModel,
}: {
  byModel: Record<string, TokenBreakdown>;
}) {
  const entries = Object.entries(byModel)
    .map(([model, breakdown]) => ({
      model,
      name: MODEL_SHORT_NAMES[model] || model,
      color: MODEL_COLORS[model] || "#94a3b8",
      cost: breakdown.estimatedCost,
      messages: breakdown.messageCount,
    }))
    .sort((a, b) => b.cost - a.cost);

  const totalCost = entries.reduce((s, e) => s + e.cost, 0);
  if (totalCost === 0) return null;

  return (
    <Card className="col-span-full">
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Cost by Model
      </h3>
      {/* Stacked bar */}
      <div className="h-6 flex rounded-full overflow-hidden bg-slate-100">
        {entries.map((e) => {
          const pct = (e.cost / totalCost) * 100;
          if (pct < 0.5) return null;
          return (
            <div
              key={e.model}
              className="h-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor: e.color,
              }}
              title={`${e.name}: ${formatCost(e.cost)}`}
            />
          );
        })}
      </div>
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-6">
        {entries.map((e) => (
          <div key={e.model} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: e.color }}
            />
            <span className="text-sm text-slate-700">
              {e.name}{" "}
              <span className="font-mono text-slate-500">
                {formatCost(e.cost)} ({Math.round((e.cost / totalCost) * 100)}
                %)
              </span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
