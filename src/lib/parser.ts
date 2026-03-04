import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import * as readline from "readline";
import { ParsedAssistantRecord, ParsedUserRecord } from "./types";

const CLAUDE_DIR = path.join(os.homedir(), ".claude", "projects");

interface RawAssistantMessage {
  type: "assistant";
  timestamp?: string;
  sessionId?: string;
  cwd?: string;
  message?: {
    model?: string;
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
      cache_creation_input_tokens?: number;
      cache_read_input_tokens?: number;
    };
  };
}

interface RawUserMessage {
  type: "user";
  timestamp?: string;
  sessionId?: string;
}

function findJsonlFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findJsonlFiles(full));
    } else if (entry.name.endsWith(".jsonl")) {
      results.push(full);
    }
  }
  return results;
}

function extractProjectName(filePath: string): string {
  // Path like: ~/.claude/projects/-Users-pramod-econSimplify/uuid.jsonl
  const relative = path.relative(CLAUDE_DIR, filePath);
  const parts = relative.split(path.sep);
  const dirName = parts[0] || "unknown";
  // Convert "-Users-pramod-econSimplify" → "econSimplify"
  const segments = dirName.split("-").filter(Boolean);
  // Skip "Users" and username prefix
  const userIdx = segments.indexOf("Users");
  if (userIdx >= 0 && userIdx + 2 < segments.length) {
    return segments.slice(userIdx + 2).join("-");
  }
  return dirName;
}

export async function parseAllSessions(): Promise<{
  assistantRecords: ParsedAssistantRecord[];
  userRecords: ParsedUserRecord[];
}> {
  const files = findJsonlFiles(CLAUDE_DIR);
  const assistantRecords: ParsedAssistantRecord[] = [];
  const userRecords: ParsedUserRecord[] = [];

  for (const file of files) {
    const project = extractProjectName(file);
    const stream = fs.createReadStream(file, { encoding: "utf-8" });
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

    for await (const line of rl) {
      if (!line.trim()) continue;
      try {
        const raw = JSON.parse(line);
        if (raw.type === "assistant" && raw.message?.usage) {
          const msg = raw as RawAssistantMessage;
          const model = msg.message?.model || "unknown";
          if (model === "<synthetic>") continue;
          const usage = msg.message!.usage!;
          assistantRecords.push({
            timestamp: msg.timestamp || "",
            sessionId: msg.sessionId || "",
            model,
            project,
            cwd: msg.cwd || "",
            usage: {
              input_tokens: usage.input_tokens || 0,
              output_tokens: usage.output_tokens || 0,
              cache_creation_input_tokens:
                usage.cache_creation_input_tokens || 0,
              cache_read_input_tokens: usage.cache_read_input_tokens || 0,
            },
          });
        } else if (raw.type === "user" && raw.timestamp) {
          userRecords.push({
            timestamp: raw.timestamp,
            sessionId: raw.sessionId || "",
            project,
          });
        }
      } catch {
        // Skip malformed lines
      }
    }
  }

  // Sort by timestamp
  assistantRecords.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  userRecords.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return { assistantRecords, userRecords };
}

// Simple in-memory cache with TTL
let cachedResult: Awaited<ReturnType<typeof parseAllSessions>> | null = null;
let cacheTime = 0;
const CACHE_TTL = 30_000; // 30 seconds

export async function getCachedSessions() {
  const now = Date.now();
  if (cachedResult && now - cacheTime < CACHE_TTL) {
    return cachedResult;
  }
  cachedResult = await parseAllSessions();
  cacheTime = now;
  return cachedResult;
}
