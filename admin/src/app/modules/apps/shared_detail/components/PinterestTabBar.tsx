import type { ReactNode } from "react";
import "./PinterestTabBar.css";

export type PinterestTabVariant =
  | "overview"
  | "gallery"
  | "performance"
  | "activity"
  | "documents"
  | "metric";

export type PinterestTabItem = {
  id: string;
  label: string;
  subtitle?: string;
  variant: PinterestTabVariant;
  icon?: ReactNode;
  badge?: string;
  count?: number | string | null;
  keyLabel?: string;
  keyValue?: ReactNode;
  statusText?: string;
  images?: string[];
  sparkline?: number[];
  activityItems?: Array<{ text: string; dotColor?: string }>;
  tags?: string[];
};

type Props = {
  tabs: PinterestTabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
};

const DEFAULT_SPARKLINE = [18, 28, 22, 39, 34, 48, 42, 61, 55, 72];

const DefaultIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const Sparkline = ({ points, active }: { points: number[]; active: boolean }) => {
  const vals = points.length >= 2 ? points : DEFAULT_SPARKLINE;
  const max = Math.max(...vals, 1);
  const min = Math.min(...vals, 0);
  const span = Math.max(max - min, 1);
  const coords = vals.map((v, i) => {
    const x = Math.round((i / (vals.length - 1)) * 100);
    const y = Math.round(28 - ((v - min) / span) * 22);
    return `${x},${y}`;
  });
  const stroke = active ? "#ffffff" : "#2e2214";
  const last = coords[coords.length - 1].split(",");

  return (
    <svg viewBox="0 0 100 32" style={{ width: 88, height: 30, flexShrink: 0 }} aria-hidden="true">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(" ")}
      />
      <circle cx={last[0]} cy={last[1]} r="2.6" fill={stroke} />
    </svg>
  );
};

export default function PinterestTabBar({ tabs, activeTab, onChange }: Props) {
  if (tabs.length <= 1) return null;

  const colClass =
    tabs.length <= 2
      ? "ptb-cols-2"
      : tabs.length === 3
        ? "ptb-cols-3"
        : "ptb-cols-4";

  return (
    <div role="tablist" aria-label="Detail workspace sections" className={`ptb-masonry ${colClass}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isMetric = tab.variant === "metric";

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`ptb-pin${isMetric ? " ptb-pin--metric" : ""}`}
          >
            {tab.variant === "overview" && (
              <>
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                    <span className="ptb-icon-box">{tab.icon ?? <DefaultIcon />}</span>
                    <div style={{ minWidth: 0 }}>
                      <div className="ptb-title ptb-truncate">{tab.label}</div>
                      {tab.subtitle && <div className="ptb-sub ptb-truncate">{tab.subtitle}</div>}
                    </div>
                  </div>
                  {tab.badge && <span className="ptb-pill">{tab.badge}</span>}
                </div>

                <div className="ptb-summary-box d-flex flex-wrap align-items-end justify-content-between gap-2">
                  <div style={{ minWidth: 0 }}>
                    {tab.keyLabel && (
                      <div
                        className="ptb-sub ptb-truncate"
                        style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}
                      >
                        {tab.keyLabel}
                      </div>
                    )}
                    <div className="ptb-title ptb-tabular ptb-truncate" style={{ fontSize: 17, marginTop: 2 }}>
                      {tab.keyValue ?? "—"}
                    </div>
                  </div>
                  {tab.statusText && <span className="ptb-pill ptb-pill--status">{tab.statusText}</span>}
                </div>
              </>
            )}

            {tab.variant === "gallery" && (
              <>
                <div className="ptb-collage">
                  {[0, 1, 2].map((idx) => {
                    const url = tab.images?.[idx];
                    return (
                      <div key={idx} className={idx === 0 ? "ptb-collage-hero" : "ptb-collage-thumb"}>
                        {url ? (
                          <img src={url} alt="" />
                        ) : (
                          <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ opacity: 0.35, fontSize: 11 }}>
                            {idx === 0 ? "No preview" : "•"}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div style={{ minWidth: 0 }}>
                    <div className="ptb-title ptb-truncate">{tab.label}</div>
                    {tab.subtitle && <div className="ptb-sub ptb-truncate">{tab.subtitle}</div>}
                  </div>
                  {tab.count != null && <span className="ptb-pill ptb-tabular">{tab.count}</span>}
                </div>
              </>
            )}

            {tab.variant === "performance" && (
              <>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <div className="ptb-title ptb-truncate">{tab.label}</div>
                  <span className="ptb-pill">{tab.badge ?? "30d"}</span>
                </div>
                <div className="ptb-summary-box d-flex flex-wrap align-items-center justify-content-between gap-2 mt-0 mb-2">
                  <Sparkline points={tab.sparkline ?? DEFAULT_SPARKLINE} active={isActive} />
                  <span className="ptb-title ptb-tabular" style={{ fontSize: 20 }}>
                    {tab.count ?? 0}
                  </span>
                </div>
                {tab.subtitle && <div className="ptb-sub ptb-truncate">{tab.subtitle}</div>}
              </>
            )}

            {tab.variant === "activity" && (
              <>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <div className="ptb-title ptb-truncate">{tab.label}</div>
                  {tab.count != null && <span className="ptb-pill ptb-tabular">{tab.count}</span>}
                </div>
                <div className="d-flex flex-column gap-1">
                  {(tab.activityItems?.length
                    ? tab.activityItems.slice(0, 2)
                    : [{ text: tab.subtitle || "Recent updates" }]
                  ).map((item, idx) => (
                    <div key={idx} className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: isActive ? "#ffffff" : "#2e2214",
                          opacity: isActive ? 0.85 : 0.7,
                          flexShrink: 0,
                        }}
                      />
                      <span className="ptb-sub ptb-truncate">{item.text}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab.variant === "documents" && (
              <>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <div className="ptb-title ptb-truncate">{tab.label}</div>
                  {tab.count != null && <span className="ptb-pill ptb-tabular">{tab.count}</span>}
                </div>
                <div className="d-flex flex-wrap gap-1">
                  {(tab.tags?.length ? tab.tags : ["Records"]).map((tag) => (
                    <span key={tag} className="ptb-pill">
                      {tag}
                    </span>
                  ))}
                </div>
              </>
            )}

            {isMetric && (
              <div className="d-flex align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                  <span className="ptb-icon-box">{tab.icon ?? <DefaultIcon />}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="ptb-title ptb-truncate">{tab.label}</div>
                    {tab.subtitle && <div className="ptb-sub ptb-truncate">{tab.subtitle}</div>}
                  </div>
                </div>
                <span className="ptb-title ptb-tabular flex-shrink-0" style={{ fontSize: 17 }}>
                  {tab.count ?? "→"}
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
