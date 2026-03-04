"use client";
import { Card } from "@/components/shared/Card";
import { HourlyBucket } from "@/lib/types";
import { formatTokens } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function HourlyDistribution({ hourly }: { hourly: HourlyBucket[] }) {
  // Aggregate across all days per hour
  const hourTotals = Array.from({ length: 24 }, (_, h) => ({
    hour: h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`,
    tokens: 0,
    messages: 0,
  }));

  for (const b of hourly) {
    hourTotals[b.hour].tokens += b.totalTokens;
    hourTotals[b.hour].messages += b.messageCount;
  }

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-500 mb-4">
        Hourly Usage Distribution
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={hourTotals}>
          <XAxis dataKey="hour" fontSize={10} tick={{ fill: "#94a3b8" }} />
          <YAxis
            fontSize={10}
            tick={{ fill: "#94a3b8" }}
            tickFormatter={(v) => formatTokens(v)}
          />
          <Tooltip
            formatter={(value) => [formatTokens(Number(value)), "Tokens"]}
            labelFormatter={(label) => `Hour: ${label}`}
          />
          <Bar dataKey="tokens" fill="#6366f1" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
