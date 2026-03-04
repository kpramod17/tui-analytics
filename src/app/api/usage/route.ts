import { NextResponse } from "next/server";
import { getCachedSessions } from "@/lib/parser";
import {
  aggregateDaily,
  aggregateHourly,
  aggregateByModel,
  aggregateTotals,
  computeWeeklyPacing,
} from "@/lib/aggregator";
import { loadSettings } from "@/lib/settings";
import { UsageApiResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = loadSettings();
    const { assistantRecords } = await getCachedSessions();
    const tz = settings.timezone;

    const daily = aggregateDaily(assistantRecords, tz, settings);
    const hourly = aggregateHourly(assistantRecords, tz, settings);
    const byModel = aggregateByModel(assistantRecords, settings);
    const totals = aggregateTotals(assistantRecords, settings);
    const weeklyPacing = computeWeeklyPacing(daily, settings);

    const dates = assistantRecords.map((r) => r.timestamp).filter(Boolean);
    const dateRange = {
      from: dates[0] || "",
      to: dates[dates.length - 1] || "",
    };

    const response: UsageApiResponse = {
      daily,
      hourly,
      byModel,
      totals,
      weeklyPacing,
      dateRange,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Usage API error:", error);
    return NextResponse.json(
      { error: "Failed to load usage data" },
      { status: 500 }
    );
  }
}
