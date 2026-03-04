"use client";
import { Tip } from "@/lib/types";
import { SEVERITY_COLORS } from "@/lib/constants";

const CATEGORY_ICONS: Record<string, string> = {
  timing: "⏰",
  pacing: "📊",
  model: "🔧",
  cache: "💾",
  budget: "💰",
};

export function TipCard({ tip }: { tip: Tip }) {
  const borderColor = SEVERITY_COLORS[tip.severity] || SEVERITY_COLORS.info;
  const icon = CATEGORY_ICONS[tip.category] || "💡";

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex gap-4"
      style={{ borderLeftWidth: 4, borderLeftColor: borderColor }}
    >
      <div className="text-2xl flex-shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full uppercase tracking-wider"
            style={{
              backgroundColor: borderColor + "15",
              color: borderColor,
            }}
          >
            {tip.severity}
          </span>
          <span className="text-xs text-slate-400">{tip.category}</span>
        </div>
        <h3 className="font-semibold text-slate-900 mb-1">{tip.title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {tip.description}
        </p>
        {tip.impact && (
          <p className="text-sm font-medium text-emerald-600 mt-2">
            {tip.impact}
          </p>
        )}
      </div>
    </div>
  );
}
