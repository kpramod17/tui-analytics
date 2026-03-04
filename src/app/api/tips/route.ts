import { NextResponse } from "next/server";
import { getCachedSessions } from "@/lib/parser";
import {
  aggregateDaily,
  aggregateHourly,
  aggregateByModel,
  aggregateSessions,
  computeWeeklyPacing,
} from "@/lib/aggregator";
import { loadSettings } from "@/lib/settings";
import { generateTips } from "@/lib/tips-engine";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = loadSettings();
    const { assistantRecords, userRecords } = await getCachedSessions();
    const tz = settings.timezone;

    const daily = aggregateDaily(assistantRecords, tz, settings);
    const hourly = aggregateHourly(assistantRecords, tz, settings);
    const byModel = aggregateByModel(assistantRecords, settings);
    const sessions = aggregateSessions(
      assistantRecords,
      userRecords,
      settings
    );
    const pacing = computeWeeklyPacing(daily, settings);

    const tips = generateTips(daily, hourly, byModel, sessions, pacing, settings);

    return NextResponse.json({ tips });
  } catch (error) {
    console.error("Tips API error:", error);
    return NextResponse.json(
      { error: "Failed to generate tips" },
      { status: 500 }
    );
  }
}
