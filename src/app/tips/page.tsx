"use client";
import { useTips } from "@/hooks/useTips";
import { TipCard } from "@/components/tips/TipCard";

export default function TipsPage() {
  const { data, isLoading, error } = useTips();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">Analyzing your usage...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-rose-500">Failed to generate tips.</div>
      </div>
    );
  }

  const { tips } = data;
  const hasActionable = tips.some((t) => t.severity !== "info");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Optimization Tips</h2>
        <p className="text-sm text-slate-500 mt-1">
          Actionable recommendations based on your actual usage data
        </p>
      </div>

      {!hasActionable && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
          <p className="text-lg font-semibold text-emerald-700">
            Your usage is well-optimized!
          </p>
          <p className="text-sm text-emerald-600 mt-1">
            No major optimization opportunities found. Keep it up!
          </p>
        </div>
      )}

      <div className="space-y-4">
        {tips.map((tip) => (
          <TipCard key={tip.id} tip={tip} />
        ))}
      </div>
    </div>
  );
}
