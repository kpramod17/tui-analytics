"use client";
import useSWR from "swr";
import { SessionsApiResponse } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useSessions() {
  const { data, error, isLoading } = useSWR<SessionsApiResponse>(
    "/api/sessions",
    fetcher,
    { refreshInterval: 30000 }
  );
  return { data, error, isLoading };
}
