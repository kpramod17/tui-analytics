"use client";
import { useState } from "react";
import { useSessions } from "@/hooks/useSessions";
import { Card } from "@/components/shared/Card";
import { SessionSummary } from "@/lib/types";
import { MODEL_SHORT_NAMES } from "@/lib/constants";
import {
  formatCost,
  formatTokens,
  formatDuration,
  formatPercent,
} from "@/lib/utils";

type SortKey = "startTime" | "estimatedCost" | "totalTokens" | "durationMinutes";

export default function SessionsPage() {
  const { data, isLoading, error } = useSessions();
  const [sortBy, setSortBy] = useState<SortKey>("startTime");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterProject, setFilterProject] = useState("");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">Loading sessions...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-rose-500">Failed to load sessions.</div>
      </div>
    );
  }

  const projects = Array.from(
    new Set(data.sessions.map((s) => s.project))
  ).sort();

  let sessions = [...data.sessions];

  if (filterProject) {
    sessions = sessions.filter((s) => s.project === filterProject);
  }

  sessions.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    return sortDir === "asc"
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortDir("desc");
    }
  }

  const arrow = (key: SortKey) =>
    sortBy === key ? (sortDir === "asc" ? " ↑" : " ↓") : "";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Sessions</h2>
          <p className="text-sm text-slate-500 mt-1">
            {sessions.length} session{sessions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <Card className="overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left">
              <th className="px-4 py-3 text-slate-500 font-medium">Project</th>
              <th
                className="px-4 py-3 text-slate-500 font-medium cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort("startTime")}
              >
                Time{arrow("startTime")}
              </th>
              <th
                className="px-4 py-3 text-slate-500 font-medium cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort("durationMinutes")}
              >
                Duration{arrow("durationMinutes")}
              </th>
              <th className="px-4 py-3 text-slate-500 font-medium">Msgs</th>
              <th
                className="px-4 py-3 text-slate-500 font-medium cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort("totalTokens")}
              >
                Tokens{arrow("totalTokens")}
              </th>
              <th
                className="px-4 py-3 text-slate-500 font-medium cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort("estimatedCost")}
              >
                Cost{arrow("estimatedCost")}
              </th>
              <th className="px-4 py-3 text-slate-500 font-medium">Models</th>
              <th className="px-4 py-3 text-slate-500 font-medium">Cache</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr
                key={s.sessionId}
                className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-slate-700">
                  {s.project}
                </td>
                <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                  {new Date(s.startTime).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600">
                  {formatDuration(s.durationMinutes)}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600">
                  {s.messageCount}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600">
                  {formatTokens(s.totalTokens)}
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                  {formatCost(s.estimatedCost)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {s.models.map((m) => (
                      <span
                        key={m}
                        className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded"
                      >
                        {MODEL_SHORT_NAMES[m] || m}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-slate-600">
                  {formatPercent(s.cacheHitRate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
