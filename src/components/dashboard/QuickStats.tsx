"use client";
import { Card } from "@/components/shared/Card";
import { MetricDisplay } from "@/components/shared/MetricDisplay";
import { UsageApiResponse } from "@/lib/types";
import { formatCost, formatTokens, formatPercent } from "@/lib/utils";

export function QuickStats({ data }: { data: UsageApiResponse }) {
  const { totals, daily, weeklyPacing } = data;

  // Cost this week
  const today = new Date().toISOString().slice(0, 10);
  const todayData = daily.find((d) => d.date === today);
  const costToday = todayData?.estimatedCost ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <MetricDisplay
          label="Total Cost"
          value={formatCost(totals.estimatedCost)}
          subtitle={`${totals.sessions} sessions`}
        />
      </Card>
      <Card>
        <MetricDisplay
          label="Daily Burn Rate"
          value={formatCost(weeklyPacing.currentDailyRate > 0
            ? (totals.estimatedCost / daily.length)
            : 0)}
          subtitle={`${formatTokens(weeklyPacing.currentDailyRate)} tokens/day`}
        />
      </Card>
      <Card>
        <MetricDisplay
          label="Today"
          value={formatCost(costToday)}
          subtitle={`${todayData?.messageCount ?? 0} messages`}
        />
      </Card>
      <Card>
        <MetricDisplay
          label="Cache Hit Rate"
          value={formatPercent(totals.cacheHitRate)}
          subtitle={formatTokens(totals.cacheReadTokens) + " cached"}
          color={
            totals.cacheHitRate > 0.85
              ? "text-emerald-600"
              : totals.cacheHitRate > 0.6
                ? "text-amber-600"
                : "text-rose-600"
          }
        />
      </Card>
    </div>
  );
}
