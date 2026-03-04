"use client";
import { Card } from "@/components/shared/Card";
import { WeeklyPacing } from "@/lib/types";
import { formatTokens, formatCost } from "@/lib/utils";

function getStatus(pacing: WeeklyPacing) {
  if (pacing.limit === 0) {
    return {
      label: "NOT CONFIGURED",
      color: "bg-slate-100 text-slate-600",
      borderColor: "border-slate-300",
    };
  }
  const pct = pacing.projected / pacing.limit;
  if (pct > 1.0) {
    return {
      label: "OVER LIMIT",
      color: "bg-rose-50 text-rose-700",
      borderColor: "border-rose-300",
    };
  }
  if (pct > 0.85) {
    return {
      label: "AT RISK",
      color: "bg-amber-50 text-amber-700",
      borderColor: "border-amber-300",
    };
  }
  return {
    label: "ON TRACK",
    color: "bg-emerald-50 text-emerald-700",
    borderColor: "border-emerald-300",
  };
}

export function OverageRisk({ pacing }: { pacing: WeeklyPacing }) {
  const status = getStatus(pacing);

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">Overage Risk</h3>
      <div
        className={`rounded-lg border-2 ${status.borderColor} ${status.color} px-4 py-6 text-center`}
      >
        <p className="text-xl font-bold tracking-wide">{status.label}</p>
      </div>
      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <div className="flex justify-between">
          <span>This week</span>
          <span className="font-mono">{formatTokens(pacing.used)}</span>
        </div>
        {pacing.limit > 0 && (
          <>
            <div className="flex justify-between">
              <span>Projected</span>
              <span className="font-mono">
                {formatTokens(pacing.projected)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Daily budget</span>
              <span className="font-mono">
                {formatTokens(pacing.dailyBudget)}
              </span>
            </div>
          </>
        )}
        <div className="flex justify-between">
          <span>Daily rate</span>
          <span className="font-mono">
            {formatTokens(pacing.currentDailyRate)}
          </span>
        </div>
      </div>
    </Card>
  );
}
