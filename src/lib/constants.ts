import { UserSettings } from "./types";

export const DEFAULT_SETTINGS: UserSettings = {
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  weeklyTokenLimit: 0, // 0 = not configured
  monthlyBudget: 20,
  overageRate: 0,
  planType: "pro",
  pricingOverrides: {},
};

export const MODEL_COLORS: Record<string, string> = {
  "claude-opus-4-6": "#6366f1",       // indigo-500
  "claude-sonnet-4-6": "#60a5fa",     // blue-400
  "claude-haiku-4-5-20251001": "#2dd4bf", // teal-400
};

export const MODEL_SHORT_NAMES: Record<string, string> = {
  "claude-opus-4-6": "Opus",
  "claude-sonnet-4-6": "Sonnet",
  "claude-haiku-4-5-20251001": "Haiku",
};

export const SEVERITY_COLORS: Record<string, string> = {
  high: "#f43f5e",    // rose-500
  medium: "#f59e0b",  // amber-500
  low: "#3b82f6",     // blue-500
  info: "#6b7280",    // gray-500
};

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
