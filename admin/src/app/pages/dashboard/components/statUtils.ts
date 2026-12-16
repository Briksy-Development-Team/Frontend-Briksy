export type StatCardTrend = {
  value: number | string;
  isPositive?: boolean;
  isNeutral?: boolean;
  period?: string;
};

export type StatCardProps = {
  label: string;
  value: string | number;
  icon?: React.ReactNode | string;
  trend?: StatCardTrend | null;
  changePercent?: number | string | null;
  changePeriod?: string;
  isPositive?: boolean;
  isNeutral?: boolean;
  className?: string;
  style?: React.CSSProperties;
  tone?: string;
  to?: string;
};

export type StatCardData = StatCardProps;

export type StatGridItem =
  | StatCardProps
  | [string, string | number, (string | number)?, string?];

export type DashboardStatGridProps = {
  items: StatGridItem[];
  columns?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function computeTrend(
  series: Array<Record<string, unknown>> | undefined,
  key: string,
  _fallback?: string
): { value: string; isPositive: boolean; isNeutral: boolean; period: string } {
  if (series && series.length >= 2) {
    const curr = Number(series[series.length - 1]?.[key] ?? 0);
    const prev = Number(series[series.length - 2]?.[key] ?? 0);
    if (prev > 0) {
      const diff = Math.round(((curr - prev) / prev) * 100);
      if (diff === 0) {
        return { value: "0%", isPositive: false, isNeutral: true, period: "vs. previous month" };
      }
      return {
        value: `${diff > 0 ? "+" : ""}${diff}%`,
        isPositive: diff > 0,
        isNeutral: false,
        period: "vs. previous month",
      };
    }
    if (curr > 0) {
      return { value: "New", isPositive: true, isNeutral: false, period: "vs. previous month" };
    }
    return { value: "0%", isPositive: false, isNeutral: true, period: "vs. previous month" };
  }

  return {
    value: _fallback ?? "—",
    isPositive: false,
    isNeutral: true,
    period: "insufficient data",
  };
}

export const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value ?? 0);

export const formatPercent = (value: number | null | undefined) =>
  `${(value ?? 0).toFixed(1)}%`;

const csvCell = (value: unknown) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

export const downloadCsv = (
  filename: string,
  headers: string[],
  rows: Array<Array<unknown>>,
) => {
  const csv = [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "•";
