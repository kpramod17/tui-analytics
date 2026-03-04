"use client";
import useSWR from "swr";
import { UsageApiResponse } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useUsageData() {
  const { data, error, isLoading } = useSWR<UsageApiResponse>(
    "/api/usage",
    fetcher,
    { refreshInterval: 30000 }
  );
  return { data, error, isLoading };
}
