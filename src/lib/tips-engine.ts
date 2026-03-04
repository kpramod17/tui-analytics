import {
  DailyUsage,
  HourlyBucket,
  SessionSummary,
  Tip,
  TokenBreakdown,
  UserSettings,
  WeeklyPacing,
} from "./types";
import { DAYS_OF_WEEK } from "./constants";
import { MODEL_SHORT_NAMES } from "./constants";
import { formatTokens, formatCost } from "./utils";

function shortModel(model: string): string {
  return MODEL_SHORT_NAMES[model] || model.split("-").pop() || model;
}

// Tip 1: Find idle time windows
function analyzeIdleTimeWindows(
  hourly: HourlyBucket[],
  _settings: UserSettings
): Tip[] {
  // Aggregate across all days to get per-hour totals
  const hourTotals = Array.from({ length: 24 }, () => ({
    tokens: 0,
    messages: 0,
  }));
  for (const b of hourly) {
    hourTotals[b.hour].tokens += b.totalTokens;
    hourTotals[b.hour].messages += b.messageCount;
  }

  const totalMessages = hourTotals.reduce((s, h) => s + h.messages, 0);
  if (totalMessages === 0) return [];

  // Find contiguous idle blocks (hours with <5% of average)
  const avgPerHour = totalMessages / 24;
  const idleHours: number[] = [];
  for (let h = 0; h < 24; h++) {
    if (hourTotals[h].messages < avgPerHour * 0.1) {
      idleHours.push(h);
    }
  }

  if (idleHours.length < 2) return [];

  // Find contiguous blocks
  const blocks: { start: number; end: number }[] = [];
  let blockStart = idleHours[0];
  let prev = idleHours[0];
  for (let i = 1; i < idleHours.length; i++) {
    if (idleHours[i] !== prev + 1) {
      if (prev - blockStart >= 1) {
        blocks.push({ start: blockStart, end: prev + 1 });
      }
      blockStart = idleHours[i];
    }
    prev = idleHours[i];
  }
  if (prev - blockStart >= 1) {
    blocks.push({ start: blockStart, end: prev + 1 });
  }

  if (blocks.length === 0) return [];

  const largest = blocks.reduce((a, b) =>
    b.end - b.start > a.end - a.start ? b : a
  );
  const formatHour = (h: number) =>
    `${h === 0 ? 12 : h > 12 ? h - 12 : h}${h < 12 ? "am" : "pm"}`;

  // Find peak hours
  const peakHour = hourTotals.reduce(
    (best, h, i) => (h.messages > hourTotals[best].messages ? i : best),
    0
  );

  return [
    {
      id: "idle-time-windows",
      severity: "medium",
      category: "timing",
      title: `Your ${formatHour(largest.start)}-${formatHour(largest.end)} window is nearly idle`,
      description: `Over your session history, you've used very few tokens between ${formatHour(largest.start)} and ${formatHour(largest.end)}. Your peak usage is around ${formatHour(peakHour)}. Spreading work into these idle hours could help you stay under session rate limits and use your allocation more evenly.`,
      impact: `${largest.end - largest.start} idle hours could absorb ~${Math.round(((largest.end - largest.start) / 24) * 100)}% of daily workload`,
      dataPoints: {
        idleBlocks: blocks,
        peakHour,
        idleHourCount: idleHours.length,
      },
    },
  ];
}

// Tip 2: Daily pacing analysis
function analyzeDailyPacing(
  pacing: WeeklyPacing,
  settings: UserSettings
): Tip[] {
  if (settings.weeklyTokenLimit === 0) return []; // Not configured

  const { used, projected, limit, daysRemaining, currentDailyRate } = pacing;
  const pctUsed = used / limit;

  if (projected > limit * 1.1) {
    return [
      {
        id: "pacing-over",
        severity: "high",
        category: "pacing",
        title: `On pace to exceed weekly limit by ${formatTokens(projected - limit)}`,
        description: `At your current daily rate of ${formatTokens(currentDailyRate)} tokens/day, you'll use ${formatTokens(projected)} tokens this week — ${Math.round((projected / limit) * 100)}% of your ${formatTokens(limit)} limit. You have ${daysRemaining} day${daysRemaining !== 1 ? "s" : ""} left.`,
        impact: `Reduce daily usage by ${formatTokens(currentDailyRate - limit / 7)}/day to stay within limit`,
        dataPoints: { used, projected, limit, daysRemaining },
      },
    ];
  }

  if (pctUsed < 0.3 && daysRemaining <= 3) {
    return [
      {
        id: "pacing-under",
        severity: "low",
        category: "pacing",
        title: `Only used ${Math.round(pctUsed * 100)}% of weekly limit with ${daysRemaining} days left`,
        description: `You've used ${formatTokens(used)} of your ${formatTokens(limit)} weekly limit. You have capacity for ${formatTokens(limit - used)} more tokens before the week resets.`,
        impact: `${formatTokens(limit - used)} unused tokens available`,
        dataPoints: { used, limit, daysRemaining },
      },
    ];
  }

  return [];
}

// Tip 3: Weekend vs weekday imbalance
function analyzeWeekendWeekdayBalance(daily: DailyUsage[]): Tip[] {
  const weekdayDays = new Set<string>();
  const weekendDays = new Set<string>();
  let weekdayTokens = 0;
  let weekendTokens = 0;

  for (const d of daily) {
    const date = new Date(d.date + "T12:00:00");
    const dow = date.getDay(); // 0=Sun, 6=Sat
    if (dow === 0 || dow === 6) {
      weekendDays.add(d.date);
      weekendTokens += d.totalTokens;
    } else {
      weekdayDays.add(d.date);
      weekdayTokens += d.totalTokens;
    }
  }

  const weekdayAvg =
    weekdayDays.size > 0 ? weekdayTokens / weekdayDays.size : 0;
  const weekendAvg =
    weekendDays.size > 0 ? weekendTokens / weekendDays.size : 0;

  if (weekdayAvg === 0 && weekendAvg === 0) return [];

  const ratio =
    weekendAvg > weekdayAvg
      ? weekendAvg / (weekdayAvg || 1)
      : weekdayAvg / (weekendAvg || 1);

  if (ratio < 1.5) return [];

  const heavier = weekendAvg > weekdayAvg ? "weekends" : "weekdays";
  const lighterAvg = Math.min(weekdayAvg, weekendAvg);
  const heavierAvg = Math.max(weekdayAvg, weekendAvg);

  return [
    {
      id: "weekend-weekday-imbalance",
      severity: "low",
      category: "timing",
      title: `Your ${heavier} use ${ratio.toFixed(1)}x more tokens than ${heavier === "weekends" ? "weekdays" : "weekends"}`,
      description: `Average daily tokens on ${heavier}: ${formatTokens(heavierAvg)} vs ${formatTokens(lighterAvg)} on ${heavier === "weekends" ? "weekdays" : "weekends"}. If your plan limits reset weekly, balancing intensive sessions across more days helps avoid daily rate caps.`,
      impact: `Rebalancing could smooth usage across the week`,
      dataPoints: { weekdayAvg, weekendAvg, ratio },
    },
  ];
}

// Tip 4: Model cost optimization
function analyzeModelCostOptimization(
  byModel: Record<string, TokenBreakdown>
): Tip[] {
  const models = Object.entries(byModel);
  if (models.length < 2) return [];

  // Calculate cost per message for each model
  const costPerMsg = models
    .filter(([, b]) => b.messageCount > 0)
    .map(([model, b]) => ({
      model,
      costPerMsg: b.estimatedCost / b.messageCount,
      totalCost: b.estimatedCost,
      messages: b.messageCount,
      pctCost:
        b.estimatedCost /
        models.reduce((s, [, bb]) => s + bb.estimatedCost, 0),
    }))
    .sort((a, b) => b.totalCost - a.totalCost);

  const most = costPerMsg[0];
  const cheapest = costPerMsg[costPerMsg.length - 1];

  if (!most || !cheapest || most.model === cheapest.model) return [];
  if (most.pctCost < 0.7) return []; // Not dominated by one model

  const savingsIf30Shift =
    most.messages * 0.3 * (most.costPerMsg - cheapest.costPerMsg);

  if (savingsIf30Shift < 1) return []; // Not worth mentioning

  return [
    {
      id: "model-cost-optimization",
      severity: "high",
      category: "model",
      title: `${Math.round(most.pctCost * 100)}% of spend is on ${shortModel(most.model)} — ${shortModel(cheapest.model)} is ${(most.costPerMsg / cheapest.costPerMsg).toFixed(1)}x cheaper per message`,
      description: `${shortModel(most.model)} costs ${formatCost(most.costPerMsg)}/message while ${shortModel(cheapest.model)} costs ${formatCost(cheapest.costPerMsg)}/message. For routine tasks like simple edits, file reads, or quick lookups, ${shortModel(cheapest.model)} could handle them at a fraction of the cost.`,
      impact: `Potential savings: ~${formatCost(savingsIf30Shift)}/period by shifting 30% of ${shortModel(most.model)} to ${shortModel(cheapest.model)}`,
      dataPoints: { costPerMsg },
    },
  ];
}

// Tip 5: Cache efficiency
function analyzeCacheEfficiency(
  byModel: Record<string, TokenBreakdown>
): Tip[] {
  let totalInput = 0;
  let totalCacheRead = 0;
  let totalCacheCreate = 0;

  for (const b of Object.values(byModel)) {
    totalInput += b.inputTokens + b.cacheCreateTokens + b.cacheReadTokens;
    totalCacheRead += b.cacheReadTokens;
    totalCacheCreate += b.cacheCreateTokens;
  }

  if (totalInput === 0) return [];
  const hitRate = totalCacheRead / totalInput;

  if (hitRate >= 0.85) {
    // Calculate savings from caching
    // Without cache: all cache_read tokens would be full-price input
    // Rough savings: cache_read_tokens * (input_price - cache_read_price) / MTok
    // Simplify: assume average ~$4.5/MTok input vs ~$0.45/MTok cache read
    const estimatedSavings =
      (totalCacheRead / 1_000_000) * (4.5 - 0.45);
    return [
      {
        id: "cache-efficiency-good",
        severity: "info",
        category: "cache",
        title: `Cache efficiency is excellent (${(hitRate * 100).toFixed(1)}% hit rate)`,
        description: `${(hitRate * 100).toFixed(1)}% of your input tokens come from cache, saving you an estimated ${formatCost(estimatedSavings)} compared to no-cache pricing. Keep using long, continuous sessions to maximize cache reuse.`,
        impact: `Already saving ~${formatCost(estimatedSavings)} from caching`,
        dataPoints: { hitRate, totalCacheRead, totalCacheCreate },
      },
    ];
  }

  if (hitRate < 0.6) {
    return [
      {
        id: "cache-efficiency-low",
        severity: "medium",
        category: "cache",
        title: `Low cache hit rate (${(hitRate * 100).toFixed(1)}%) — longer sessions could help`,
        description: `Only ${(hitRate * 100).toFixed(1)}% of your input tokens are cache hits. Short, disconnected sessions force more cache rebuilding. Try longer sessions and resume existing sessions instead of starting new ones.`,
        impact: `Improving to 85%+ could reduce input costs by ~${Math.round((0.85 - hitRate) * 100)}%`,
        dataPoints: { hitRate, totalCacheRead, totalCacheCreate },
      },
    ];
  }

  return [];
}

// Tip 6: Burst session detection
function detectBurstSessions(sessions: SessionSummary[]): Tip[] {
  const expensive = sessions
    .filter((s) => s.estimatedCost > 15 && s.durationMinutes < 120)
    .sort((a, b) => b.estimatedCost - a.estimatedCost)
    .slice(0, 3);

  if (expensive.length === 0) return [];

  const totalBurst = expensive.reduce((s, e) => s + e.estimatedCost, 0);

  return [
    {
      id: "burst-sessions",
      severity: "medium",
      category: "budget",
      title: `${expensive.length} session${expensive.length > 1 ? "s" : ""} consumed ${formatCost(totalBurst)} in under 2 hours each`,
      description: `Your most intensive short sessions: ${expensive.map((s) => `${s.project} (${formatCost(s.estimatedCost)})`).join(", ")}. Burst sessions burn through allocation quickly. Consider breaking large tasks into smaller increments.`,
      impact: `${formatCost(totalBurst)} spent in intensive bursts`,
      dataPoints: {
        sessions: expensive.map((s) => ({
          id: s.sessionId.slice(0, 8),
          project: s.project,
          cost: s.estimatedCost,
          duration: s.durationMinutes,
        })),
      },
    },
  ];
}

// Tip 7: Usage gap detection
function detectUsageGaps(daily: DailyUsage[]): Tip[] {
  if (daily.length < 3) return [];

  const dateSet = new Set(daily.map((d) => d.date));
  const firstDate = new Date(daily[0].date + "T12:00:00");
  const lastDate = new Date(daily[daily.length - 1].date + "T12:00:00");

  const allDates: string[] = [];
  const cursor = new Date(firstDate);
  while (cursor <= lastDate) {
    allDates.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }

  // Find gaps
  const gaps: string[] = [];
  for (const d of allDates) {
    if (!dateSet.has(d)) gaps.push(d);
  }

  if (gaps.length === 0) return [];

  // Find longest contiguous gap
  let maxRun = 1;
  let currentRun = 1;
  let maxStart = gaps[0];
  let currentStart = gaps[0];

  for (let i = 1; i < gaps.length; i++) {
    const prev = new Date(gaps[i - 1] + "T12:00:00");
    const curr = new Date(gaps[i] + "T12:00:00");
    if (curr.getTime() - prev.getTime() === 86400000) {
      currentRun++;
    } else {
      if (currentRun > maxRun) {
        maxRun = currentRun;
        maxStart = currentStart;
      }
      currentRun = 1;
      currentStart = gaps[i];
    }
  }
  if (currentRun > maxRun) {
    maxRun = currentRun;
    maxStart = currentStart;
  }

  if (maxRun < 2) return [];

  const endDate = new Date(
    new Date(maxStart + "T12:00:00").getTime() + (maxRun - 1) * 86400000
  );

  return [
    {
      id: "usage-gaps",
      severity: "medium",
      category: "timing",
      title: `${maxRun} consecutive idle days (${maxStart} to ${endDate.toISOString().slice(0, 10)})`,
      description: `You had ${gaps.length} total idle day${gaps.length > 1 ? "s" : ""} in your history, with the longest gap being ${maxRun} days. If your plan allocates tokens daily, these unused tokens don't carry forward. Consider lighter tasks (docs review, code reading) on quiet days.`,
      impact: `${gaps.length} days of unused daily allocation`,
      dataPoints: { gaps, maxRun, maxStart },
    },
  ];
}

// Main entry point
export function generateTips(
  daily: DailyUsage[],
  hourly: HourlyBucket[],
  byModel: Record<string, TokenBreakdown>,
  sessions: SessionSummary[],
  pacing: WeeklyPacing,
  settings: UserSettings
): Tip[] {
  const tips: Tip[] = [];

  tips.push(...analyzeIdleTimeWindows(hourly, settings));
  tips.push(...analyzeDailyPacing(pacing, settings));
  tips.push(...analyzeWeekendWeekdayBalance(daily));
  tips.push(...analyzeModelCostOptimization(byModel));
  tips.push(...analyzeCacheEfficiency(byModel));
  tips.push(...detectBurstSessions(sessions));
  tips.push(...detectUsageGaps(daily));

  // Sort by severity
  const severityOrder: Record<string, number> = {
    high: 0,
    medium: 1,
    low: 2,
    info: 3,
  };
  tips.sort(
    (a, b) => (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3)
  );

  // If all tips are info-level, add a "you're optimized" note
  if (tips.length === 0 || tips.every((t) => t.severity === "info")) {
    tips.unshift({
      id: "no-optimization-needed",
      severity: "info",
      category: "budget",
      title: "Your usage is well-balanced",
      description:
        "Based on your session data, your token usage is distributed fairly evenly with no major optimization opportunities. Keep it up!",
      impact: "No action needed",
      dataPoints: {},
    });
  }

  return tips;
}
