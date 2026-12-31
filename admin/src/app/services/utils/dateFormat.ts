type FormatOptions = {
  withRelative?: boolean;
  locale?: string;
};

export const formatDateTime = (
  value?: string | null,
  options: FormatOptions = {}
) => {
  if (!value) return "—";

  const { withRelative = true, locale = "en-IN" } = options;

  // Normalize non-ISO
  const normalized = value.includes(" ") ? value.replace(" ", "T") : value;

  const date = new Date(normalized);
  if (isNaN(date.getTime())) return "—";

  const absolute = date.toLocaleString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (!withRelative) return absolute;

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  let relative = "";
  if (diffDay > 0) relative = `${diffDay}d ago`;
  else if (diffHr > 0) relative = `${diffHr}h ago`;
  else relative = `${diffMin}m ago`;

  return `${absolute} (${relative})`;
};

export const timeAgo = (dateStr?: string | null, emptyLabel = "—") => {
  if (!dateStr) return emptyLabel;
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (Number.isNaN(mins)) return emptyLabel;
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
};

export const formatTimestamp = (value?: string | null) => {
  if (!value) return "—";
  const normalized = value.includes(" ") ? value.replace(" ", "T") : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
