/** Shared helper utilities for detail workspace panels and headers. */

export function getInitials(name?: string | null): string {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "BR";
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
}

export type PillTone = "success" | "warning" | "danger" | "neutral";

const SUCCESS_STATUSES = new Set([
  "active",
  "paid",
  "approved",
  "published",
  "verified",
  "enabled",
  "completed",
  "live",
  "subscribed",
  "opted in",
  "available",
]);

const WARNING_STATUSES = new Set([
  "pending",
  "draft",
  "review",
  "under review",
  "in progress",
  "scheduled",
  "paused",
  "trial",
  "under offer",
  "processing",
]);

const DANGER_STATUSES = new Set([
  "inactive",
  "failed",
  "rejected",
  "cancelled",
  "canceled",
  "expired",
  "overdue",
  "suspended",
  "deleted",
  "opted out",
  "disabled",
  "unsubscribed",
]);

export function getStatusPillTone(raw?: string | null): PillTone {
  const v = String(raw || "").trim().toLowerCase();
  if (!v) return "neutral";
  if (SUCCESS_STATUSES.has(v)) return "success";
  if (WARNING_STATUSES.has(v)) return "warning";
  if (DANGER_STATUSES.has(v)) return "danger";
  return "neutral";
}

export function getStatusPillClass(raw?: string | null): string {
  return `briksy-pill briksy-pill--${getStatusPillTone(raw)}`;
}

export function getTonePillClass(tone?: string | null): string {
  if (tone === "success" || tone === "warning" || tone === "danger") {
    return `briksy-pill briksy-pill--${tone}`;
  }
  return "briksy-pill briksy-pill--neutral";
}
