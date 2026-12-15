"use client";

export function ownerToken(): string {
  return typeof window === "undefined" ? "" : window.localStorage.getItem("ho_owner_token") ?? "";
}

export async function getJson<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "x-owner-token": ownerToken() }, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`);
  return data as T;
}

export async function api<T = any>(action: string, body?: unknown): Promise<T> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const res = await fetch(`/api/ho/${action}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", "x-owner-token": ownerToken() },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ? `${data.error}${data.code ? ` [${data.code}]` : ""}` : `HTTP ${res.status}`);
  return data as T;
}
