"use client";
import { useUsageData } from "@/hooks/useUsageData";
import { QuickStats } from "@/components/dashboard/QuickStats";
import { UsageGauge } from "@/components/dashboard/UsageGauge";
import { OverageRisk } from "@/components/dashboard/OverageRisk";
import { CostBreakdown } from "@/components/dashboard/CostBreakdown";

export default function DashboardPage() {
  const { data, isLoading, error } = useUsageData();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">
          Loading your session data...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-rose-500">
          Failed to load data. Make sure ~/.claude/projects/ exists.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">
          {data.dateRange.from
            ? `Data from ${new Date(data.dateRange.from).toLocaleDateString()} to ${new Date(data.dateRange.to).toLocaleDateString()}`
            : "No data found"}
        </p>
      </div>

      <QuickStats data={data} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UsageGauge pacing={data.weeklyPacing} />
        <OverageRisk pacing={data.weeklyPacing} />
      </div>

      <CostBreakdown byModel={data.byModel} />
    </div>
  );
}
