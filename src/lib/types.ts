// Raw parsed record from JSONL
export interface ParsedAssistantRecord {
  timestamp: string;
  sessionId: string;
  model: string;
  project: string;
  cwd: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
  };
}

export interface ParsedUserRecord {
  timestamp: string;
  sessionId: string;
  project: string;
}

export type ParsedRecord = ParsedAssistantRecord | ParsedUserRecord;

export function isAssistantRecord(r: ParsedRecord): r is ParsedAssistantRecord {
  return "usage" in r;
}

// Pricing config per model
export interface ModelPricing {
  inputPerMTok: number;
  outputPerMTok: number;
  cacheWritePerMTok: number;
  cacheReadPerMTok: number;
}

// Token breakdown for aggregation
export interface TokenBreakdown {
  inputTokens: number;
  outputTokens: number;
  cacheCreateTokens: number;
  cacheReadTokens: number;
  totalTokens: number;
  estimatedCost: number;
  messageCount: number;
}

// User settings
export interface UserSettings {
  timezone: string;
  weeklyTokenLimit: number;
  monthlyBudget: number;
  overageRate: number;
  planType: "pro" | "max5x" | "max20x";
  pricingOverrides: Record<string, Partial<ModelPricing>>;
}

// Aggregated data structures
export interface DailyUsage {
  date: string;
  inputTokens: number;
  outputTokens: number;
  cacheCreateTokens: number;
  cacheReadTokens: number;
  totalTokens: number;
  estimatedCost: number;
  messageCount: number;
  byModel: Record<string, TokenBreakdown>;
}

export interface HourlyBucket {
  dayOfWeek: number; // 0=Mon, 6=Sun
  hour: number;      // 0-23 local TZ
  totalTokens: number;
  estimatedCost: number;
  messageCount: number;
}

export interface SessionSummary {
  sessionId: string;
  project: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  totalTokens: number;
  estimatedCost: number;
  messageCount: number;
  models: string[];
  cacheHitRate: number;
}

export interface Tip {
  id: string;
  severity: "high" | "medium" | "low" | "info";
  category: "timing" | "pacing" | "model" | "cache" | "budget";
  title: string;
  description: string;
  impact: string;
  dataPoints: Record<string, unknown>;
}

export interface WeeklyPacing {
  used: number;
  projected: number;
  limit: number;
  daysRemaining: number;
  dailyBudget: number;
  currentDailyRate: number;
  onTrack: boolean;
}

export interface UsageApiResponse {
  daily: DailyUsage[];
  hourly: HourlyBucket[];
  byModel: Record<string, TokenBreakdown>;
  totals: TokenBreakdown & { cacheHitRate: number; sessions: number };
  weeklyPacing: WeeklyPacing;
  dateRange: { from: string; to: string };
}

export interface SessionsApiResponse {
  sessions: SessionSummary[];
}

export interface TipsApiResponse {
  tips: Tip[];
}
