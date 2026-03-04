import { ModelPricing, UserSettings } from "./types";

export const DEFAULT_PRICING: Record<string, ModelPricing> = {
  "claude-opus-4-6": {
    inputPerMTok: 5.0,
    outputPerMTok: 25.0,
    cacheWritePerMTok: 10.0,
    cacheReadPerMTok: 0.5,
  },
  "claude-sonnet-4-6": {
    inputPerMTok: 3.0,
    outputPerMTok: 15.0,
    cacheWritePerMTok: 6.0,
    cacheReadPerMTok: 0.3,
  },
  "claude-haiku-4-5-20251001": {
    inputPerMTok: 1.0,
    outputPerMTok: 5.0,
    cacheWritePerMTok: 2.0,
    cacheReadPerMTok: 0.1,
  },
};

function getPricing(model: string, settings?: UserSettings): ModelPricing {
  const override = settings?.pricingOverrides?.[model];
  const base = DEFAULT_PRICING[model] || DEFAULT_PRICING["claude-sonnet-4-6"];
  if (!override) return base;
  return { ...base, ...override };
}

export function calculateCost(
  model: string,
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
  },
  settings?: UserSettings
): number {
  const p = getPricing(model, settings);
  const inputCost = (usage.input_tokens / 1_000_000) * p.inputPerMTok;
  const outputCost = (usage.output_tokens / 1_000_000) * p.outputPerMTok;
  const cacheWriteCost =
    (usage.cache_creation_input_tokens / 1_000_000) * p.cacheWritePerMTok;
  const cacheReadCost =
    (usage.cache_read_input_tokens / 1_000_000) * p.cacheReadPerMTok;
  return inputCost + outputCost + cacheWriteCost + cacheReadCost;
}
