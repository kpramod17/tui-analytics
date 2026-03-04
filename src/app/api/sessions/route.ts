import { NextResponse } from "next/server";
import { getCachedSessions } from "@/lib/parser";
import { aggregateSessions } from "@/lib/aggregator";
import { loadSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = loadSettings();
    const { assistantRecords, userRecords } = await getCachedSessions();
    const sessions = aggregateSessions(
      assistantRecords,
      userRecords,
      settings
    );
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Sessions API error:", error);
    return NextResponse.json(
      { error: "Failed to load sessions" },
      { status: 500 }
    );
  }
}
