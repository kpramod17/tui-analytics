"use client";
import useSWR from "swr";
import { TipsApiResponse } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useTips() {
  const { data, error, isLoading } = useSWR<TipsApiResponse>(
    "/api/tips",
    fetcher,
    { refreshInterval: 30000 }
  );
  return { data, error, isLoading };
}
