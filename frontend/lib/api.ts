import { PaginatedResponse, Paper, FilterOptions, Question } from "../types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Generic fetch wrapper for backend calls
 */
async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  
  // Get token if we're on the client
  let token = null;
  if (typeof window !== "undefined") {
    // In a real app, NextAuth handles this, but for backend calls
    // we might need to manually pass the session token or use a Proxy
    // Here we assume standard fetch with optional auth headers
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "API Request failed");
  }

  return data as T;
}

/**
 * Fetch papers with filters
 */
export async function getPapers(params: Record<string, any> = {}): Promise<PaginatedResponse<Paper>> {
  const cleanParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      cleanParams[key] = String(value);
    }
  }
  const query = new URLSearchParams(cleanParams).toString();
  return apiFetch<PaginatedResponse<Paper>>(`/papers?${query}`);
}

/**
 * Fetch sub-categories and years for filters
 */
export async function getFilters(): Promise<FilterOptions> {
  const res = await apiFetch<{ data: FilterOptions }>("/papers/filters");
  return res.data;
}

/**
 * Fetch a single paper and its questions
 */
export async function getPaperById(id: string, token?: string): Promise<Paper & { questions: Question[], locked: boolean, remaining: number }> {
  const customHeaders: Record<string, string> = {};
  if (token) customHeaders["Authorization"] = `Bearer ${token}`;
  
  const res = await apiFetch<{ data: any }>(`/papers/${id}`, { headers: customHeaders });
  return res.data;
}

/**
 * Administrative: Fetch stats
 */
export async function getAdminStats(token: string): Promise<any> {
  return apiFetch("/admin/stats", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
