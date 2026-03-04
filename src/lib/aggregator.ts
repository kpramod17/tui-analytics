import {
  ParsedAssistantRecord,
  ParsedUserRecord,
  DailyUsage,
  HourlyBucket,
  SessionSummary,
  TokenBreakdown,
  WeeklyPacing,
  UserSettings,
} from "./types";
import { calculateCost } from "./pricing";
import {
  getLocalDateString,
  getLocalHour,
  getLocalDayOfWeek,
  getWeekStart,
} from "./utils";

function emptyBreakdown(): TokenBreakdown {
  return {
    inputTokens: 0,
    outputTokens: 0,
    cacheCreateTokens: 0,
    cacheReadTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
    messageCount: 0,
  };
}

function addToBreakdown(
  b: TokenBreakdown,
  rec: ParsedAssistantRecord,
  settings?: UserSettings
) {
  b.inputTokens += rec.usage.input_tokens;
  b.outputTokens += rec.usage.output_tokens;
  b.cacheCreateTokens += rec.usage.cache_creation_input_tokens;
  b.cacheReadTokens += rec.usage.cache_read_input_tokens;
  b.totalTokens +=
    rec.usage.input_tokens +
    rec.usage.output_tokens +
    rec.usage.cache_creation_input_tokens +
    rec.usage.cache_read_input_tokens;
  b.estimatedCost += calculateCost(rec.model, rec.usage, settings);
  b.messageCount += 1;
}

export function aggregateDaily(
  records: ParsedAssistantRecord[],
  timezone: string,
  settings?: UserSettings
): DailyUsage[] {
  const map = new Map<string, DailyUsage>();

  for (const rec of records) {
    const date = getLocalDateString(rec.timestamp, timezone);
    if (!map.has(date)) {
      map.set(date, {
        date,
        inputTokens: 0,
        outputTokens: 0,
        cacheCreateTokens: 0,
        cacheReadTokens: 0,
        totalTokens: 0,
        estimatedCost: 0,
        messageCount: 0,
        byModel: {},
      });
    }
    const day = map.get(date)!;
    day.inputTokens += rec.usage.input_tokens;
    day.outputTokens += rec.usage.output_tokens;
    day.cacheCreateTokens += rec.usage.cache_creation_input_tokens;
    day.cacheReadTokens += rec.usage.cache_read_input_tokens;
    day.totalTokens +=
      rec.usage.input_tokens +
      rec.usage.output_tokens +
      rec.usage.cache_creation_input_tokens +
      rec.usage.cache_read_input_tokens;
    day.estimatedCost += calculateCost(rec.model, rec.usage, settings);
    day.messageCount += 1;

    if (!day.byModel[rec.model]) {
      day.byModel[rec.model] = emptyBreakdown();
    }
    addToBreakdown(day.byModel[rec.model], rec, settings);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function aggregateHourly(
  records: ParsedAssistantRecord[],
  timezone: string,
  settings?: UserSettings
): HourlyBucket[] {
  // 7 days × 24 hours grid
  const grid: HourlyBucket[][] = Array.from({ length: 7 }, (_, dow) =>
    Array.from({ length: 24 }, (_, h) => ({
      dayOfWeek: dow,
      hour: h,
      totalTokens: 0,
      estimatedCost: 0,
      messageCount: 0,
    }))
  );

  for (const rec of records) {
    const dow = getLocalDayOfWeek(rec.timestamp, timezone);
    const hour = getLocalHour(rec.timestamp, timezone);
    const bucket = grid[dow][hour];
    bucket.totalTokens +=
      rec.usage.input_tokens +
      rec.usage.output_tokens +
      rec.usage.cache_creation_input_tokens +
      rec.usage.cache_read_input_tokens;
    bucket.estimatedCost += calculateCost(rec.model, rec.usage, settings);
    bucket.messageCount += 1;
  }

  return grid.flat();
}

export function aggregateByModel(
  records: ParsedAssistantRecord[],
  settings?: UserSettings
): Record<string, TokenBreakdown> {
  const map: Record<string, TokenBreakdown> = {};
  for (const rec of records) {
    if (!map[rec.model]) map[rec.model] = emptyBreakdown();
    addToBreakdown(map[rec.model], rec, settings);
  }
  return map;
}

export function aggregateTotals(
  records: ParsedAssistantRecord[],
  settings?: UserSettings
): TokenBreakdown & { cacheHitRate: number; sessions: number } {
  const totals = emptyBreakdown();
  const sessionIds = new Set<string>();

  for (const rec of records) {
    addToBreakdown(totals, rec, settings);
    sessionIds.add(rec.sessionId);
  }

  const totalInput =
    totals.inputTokens + totals.cacheCreateTokens + totals.cacheReadTokens;
  const cacheHitRate = totalInput > 0 ? totals.cacheReadTokens / totalInput : 0;

  return { ...totals, cacheHitRate, sessions: sessionIds.size };
}

export function aggregateSessions(
  assistantRecords: ParsedAssistantRecord[],
  userRecords: ParsedUserRecord[],
  settings?: UserSettings
): SessionSummary[] {
  // Group assistant records by sessionId
  const sessionMap = new Map<
    string,
    {
      records: ParsedAssistantRecord[];
      userTimestamps: string[];
    }
  >();

  for (const rec of assistantRecords) {
    if (!sessionMap.has(rec.sessionId)) {
      sessionMap.set(rec.sessionId, { records: [], userTimestamps: [] });
    }
    sessionMap.get(rec.sessionId)!.records.push(rec);
  }

  for (const rec of userRecords) {
    if (sessionMap.has(rec.sessionId)) {
      sessionMap.get(rec.sessionId)!.userTimestamps.push(rec.timestamp);
    }
  }

  const summaries: SessionSummary[] = [];

  for (const [sessionId, data] of sessionMap) {
    const { records } = data;
    if (records.length === 0) continue;

    const allTimestamps = [
      ...records.map((r) => r.timestamp),
      ...data.userTimestamps,
    ]
      .map((t) => new Date(t).getTime())
      .filter((t) => !isNaN(t))
      .sort((a, b) => a - b);

    const startTime = new Date(allTimestamps[0]).toISOString();
    const endTime = new Date(
      allTimestamps[allTimestamps.length - 1]
    ).toISOString();
    const durationMinutes =
      (allTimestamps[allTimestamps.length - 1] - allTimestamps[0]) / 60_000;

    let totalTokens = 0;
    let estimatedCost = 0;
    const models = new Set<string>();
    let totalInput = 0;
    let cacheRead = 0;

    for (const rec of records) {
      const tokens =
        rec.usage.input_tokens +
        rec.usage.output_tokens +
        rec.usage.cache_creation_input_tokens +
        rec.usage.cache_read_input_tokens;
      totalTokens += tokens;
      estimatedCost += calculateCost(rec.model, rec.usage, settings);
      models.add(rec.model);
      totalInput +=
        rec.usage.input_tokens +
        rec.usage.cache_creation_input_tokens +
        rec.usage.cache_read_input_tokens;
      cacheRead += rec.usage.cache_read_input_tokens;
    }

    summaries.push({
      sessionId,
      project: records[0].project,
      startTime,
      endTime,
      durationMinutes,
      totalTokens,
      estimatedCost,
      messageCount: records.length + data.userTimestamps.length,
      models: Array.from(models),
      cacheHitRate: totalInput > 0 ? cacheRead / totalInput : 0,
    });
  }

  return summaries.sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );
}

export function computeWeeklyPacing(
  daily: DailyUsage[],
  settings: UserSettings
): WeeklyPacing {
  const today = getLocalDateString(new Date().toISOString(), settings.timezone);
  const weekStart = getWeekStart(today);

  // Filter to current week
  const thisWeek = daily.filter((d) => d.date >= weekStart && d.date <= today);
  const used = thisWeek.reduce((sum, d) => sum + d.totalTokens, 0);

  // Days elapsed this week (Mon=1)
  const todayDate = new Date(today + "T12:00:00");
  const weekStartDate = new Date(weekStart + "T12:00:00");
  const daysElapsed =
    Math.floor(
      (todayDate.getTime() - weekStartDate.getTime()) / (86400 * 1000)
    ) + 1;
  const daysRemaining = 7 - daysElapsed;
  const currentDailyRate = daysElapsed > 0 ? used / daysElapsed : 0;
  const projected = currentDailyRate * 7;
  const limit = settings.weeklyTokenLimit;
  const dailyBudget = limit > 0 ? limit / 7 : 0;

  return {
    used,
    projected,
    limit,
    daysRemaining,
    dailyBudget,
    currentDailyRate,
    onTrack: limit === 0 || projected <= limit,
  };
}
