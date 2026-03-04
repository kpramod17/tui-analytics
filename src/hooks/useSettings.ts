"use client";
import useSWR, { mutate } from "swr";
import { UserSettings } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useSettings() {
  const { data, error, isLoading } = useSWR<UserSettings>(
    "/api/settings",
    fetcher
  );

  async function updateSettings(settings: UserSettings) {
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    mutate("/api/settings");
    // Also refresh usage/tips since they depend on settings
    mutate("/api/usage");
    mutate("/api/tips");
  }

  return { settings: data, error, isLoading, updateSettings };
}
