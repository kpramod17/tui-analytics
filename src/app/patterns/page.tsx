"use client";
import { useUsageData } from "@/hooks/useUsageData";
import { UsageHeatmap } from "@/components/patterns/UsageHeatmap";
import { DailyTimeline } from "@/components/patterns/DailyTimeline";
import { ModelBreakdown } from "@/components/patterns/ModelBreakdown";
import { HourlyDistribution } from "@/components/patterns/HourlyDistribution";
import { CacheEfficiency } from "@/components/patterns/CacheEfficiency";

export default function PatternsPage() {
  const { data, isLoading, error } = useUsageData();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">Loading patterns...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-rose-500">Failed to load data.</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Usage Patterns</h2>
        <p className="text-sm text-slate-500 mt-1">
          When and how you use your tokens
        </p>
      </div>

      <UsageHeatmap hourly={data.hourly} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HourlyDistribution hourly={data.hourly} />
        <ModelBreakdown byModel={data.byModel} />
      </div>

      <DailyTimeline daily={data.daily} pacing={data.weeklyPacing} />

      <CacheEfficiency byModel={data.byModel} />
    </div>
  );
}
