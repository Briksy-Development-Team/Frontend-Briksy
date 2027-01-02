import type { ReactNode } from "react";
import type { RowAction } from "./table/EntityTable";
import type { AddAction, BulkAction } from "./components/header/EntityHeader";
import type { BreadcrumbItem } from "./components/header/PageHeader";
import type { SummaryCardItem } from "./components/header/SummaryFilters";
import type { FilterConfig } from "./components/header/FilterDropdown";

export type { RowAction, AddAction, BulkAction, BreadcrumbItem, SummaryCardItem, FilterConfig };

export type Column<T> = {
  Header: string;
  accessor: Extract<keyof T, string> | `${Extract<keyof T, string>}.${string}`;
  sortable?: boolean;
  alwaysVisible?: boolean;
  /** Wording for the status pill when it differs from the stored value. */
  statusLabel?: (row: T) => string;
  Cell?: (props: { value: T[keyof T]; row: T }) => ReactNode;
};

export type QueryParams = {
  page: number;
  per_page: number;
  search: string;
  sort?: string;
  direction?: "asc" | "desc";
  filters?: Record<string, unknown>;
};

export const isPinnedCol = (col: { accessor: string; Header: string; alwaysVisible?: boolean }) =>
  Boolean(col.alwaysVisible) || /^(id|display_id)$/i.test(col.accessor) || /^id$/i.test(col.Header.trim());

const DOTS: [RegExp, string][] = [
  [/published|verified|active|completed|enabled|paid/, "#1F7A4D"],
  [/pending|review|waiting|unpaid|unverified/, "#B4690E"],
  [/approved/, "#1D5FA7"],
  [/rejected|failed|suspended|cancelled|lost|closed/, "#B42318"],
  [/archived|inactive/, "#6E685F"],
  [/draft|new/, "#B8ACA0"],
];

const FALLBACK_DOTS = ["#1D5FA7", "#7C5F42", "#0E7490", "#9333EA", "#B4690E", "#1F7A4D", "#C2410C", "#4F46E5"];

export const dotColor = (s: string) => {
  const matched = DOTS.find(([re]) => re.test(s.toLowerCase()))?.[1];
  if (matched) return matched;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return FALLBACK_DOTS[Math.abs(h) % FALLBACK_DOTS.length];
};
