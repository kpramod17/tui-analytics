import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { UserSettings } from "./types";
import { DEFAULT_SETTINGS } from "./constants";

const SETTINGS_PATH = path.join(os.homedir(), ".tui-analytics-settings.json");

export function loadSettings(): UserSettings {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      const raw = fs.readFileSync(SETTINGS_PATH, "utf-8");
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Fall through to defaults
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: UserSettings): void {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), "utf-8");
}
