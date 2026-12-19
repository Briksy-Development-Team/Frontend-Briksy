import { useEffect, useState } from "react";
import type { DetailConfig } from "./core/DetailTypes";
import WorkspaceHeader from "./components/WorkspaceHeader";
import SectionRenderer from "./components/SectionRenderer";
import { getDisplayId } from "../../../services/utils/displayId";
import type { RowAction } from "../shared_table/entity-list/table/EntityTable";

type BentoRecord = {
  id?: string | null;
  display_id?: string | null;
  generated_id?: string | null;
  title?: string;
  status?: string;
  price?: number | null;
  price_min?: number | null;
  price_max?: number | null;
  pricing_type?: string | null;
  transaction_status?: string | null;
  full_address?: string | null;
  address?: string | null;
  location_verified?: boolean;
  property_type?: { name?: string | null } | null;
  reviewer?: { name?: string | null } | null;
  images?: Array<{ url?: string }>;
  floorplan?: { url?: string } | null;
  videos?: unknown[];
  shorts?: unknown[];
  timeline_events?: unknown[];
  inquiries_count?: number;
  enquiries_count?: number;
  views_count?: number;
  analytics_summary?: { views?: number };
  updated_at?: string | null;
  reviewed_at?: string | null;
  created_at?: string | null;
};

type Props<T> = {
  config: DetailConfig<T>;
  data: T | null;
  isLoading: boolean;
  error?: unknown;
  rowActions?: RowAction<T>[];
};

const shortDate = (val?: string | null) =>
  val ? new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";

const listingPrice = (d: BentoRecord) => {
  if (d?.pricing_type === "estimated" && d?.price_min != null && d?.price_max != null) {
    return `$${Number(d.price_min).toLocaleString()} – $${Number(d.price_max).toLocaleString()}`;
  }
  return d?.price != null ? `$${Number(d.price).toLocaleString()}` : "—";
};

export default function DynamicWorkspace<T>({ config, data, isLoading, error, rowActions }: Props<T>) {
  const [activeTab, setActiveTab] = useState<string>(config.tabs[0]?.id || "");
  const visibleTabs = config.tabs.filter((tab) => !tab.showIf || (data && tab.showIf(data)));

  const recordId = (data as BentoRecord | null)?.id;
  useEffect(() => {
    setActiveTab(visibleTabs[0]?.id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, recordId]);

  useEffect(() => {
    if (!visibleTabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(visibleTabs[0]?.id || "");
    }
  }, [activeTab, visibleTabs]);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center h-400px">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="alert alert-danger d-flex align-items-center p-5">
        <div className="d-flex flex-column">
          <h4 className="mb-1 text-danger">Error Loading Workspace</h4>
          <span>Failed to load entity data. Please try again.</span>
        </div>
      </div>
    );
  }

  const currentTabConfig = visibleTabs.find((t) => t.id === activeTab);
  const activeSections = config.sections.filter(
    (s) => currentTabConfig?.sections.includes(s.id) && (!s.showIf || s.showIf(data)),
  );

  const triggerAction = (labelMatch: string) => {
    const target = rowActions?.find(
      (a) => a.label?.toLowerCase().includes(labelMatch.toLowerCase()) && (!a.showIf || a.showIf(data)),
    );
    target?.onClick?.(data);
  };

  const d = data as BentoRecord & {
    status?: string;
    staff_count?: number;
    properties_count?: number;
    projects_count?: number;
    orders_count?: number;
    services_count?: number;
  };
  const photos: string[] = Array.isArray(d?.images) ? d.images.map((i) => i?.url ?? "").filter(Boolean) : [];
  const floorplans: string[] = d?.floorplan?.url ? [d.floorplan.url] : [];
  const videosCount = (Array.isArray(d?.videos) ? d.videos.length : 0) + (Array.isArray(d?.shorts) ? d.shorts.length : 0);
  const mediaThumbs = [...photos, ...floorplans].slice(0, 3);
  const mediaTotal = photos.length + floorplans.length + videosCount;
  const activityCount = Array.isArray(d?.timeline_events) ? d.timeline_events.length : 0;
  const enquiriesCount = Number(d?.inquiries_count ?? d?.enquiries_count ?? 0);
  const viewsCount = Number(d?.views_count ?? d?.analytics_summary?.views ?? 0);
  const checksPassed = [Boolean(d?.title), Boolean(d?.full_address ?? d?.address), Boolean(d?.location_verified), Boolean(d?.reviewer?.name || d?.status === "Approved" || d?.status === "Published"), d?.status === "Published"].filter(Boolean).length;
  const txLabel = d?.transaction_status === "LEASE" ? "FOR RENT" : d?.transaction_status === "SOLD" ? "SOLD" : d?.transaction_status === "LEASED" ? "LEASED" : "FOR SALE";
  const firstMetric = config.header.metrics?.find((m) => !m.showIf || m.showIf(data));
  const secondaryTabs = visibleTabs.slice(1);

  return (
    <div className="d-flex flex-column gap-5" style={{ fontFamily: "Inter, Helvetica, sans-serif" }}>
      <style>{`
        .briksy-bento-tab {
          background: #ffffff;
          color: #1f160d;
          border: 1px solid #e6ddd2;
          border-radius: 14px;
          cursor: pointer;
          transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease, color 0.16s ease;
        }
        .briksy-bento-tab:hover:not(.is-active) {
          border-color: #2e2214;
          box-shadow: 0 4px 14px rgba(46, 34, 20, 0.08);
        }
        .briksy-bento-tab.is-active {
          background: linear-gradient(180deg, #2e2214 0%, #241a0f 100%);
          color: #ffffff;
          border-color: #2e2214;
          box-shadow: 0 8px 20px rgba(36, 26, 15, 0.16);
        }
      `}</style>
      <WorkspaceHeader config={config.header} data={data} rowActions={rowActions} />

      {/* Navigation: Bento Tab Strip across all multi-tab detail pages */}
      {visibleTabs.length > 1 ? (
        <div className="row g-3 align-items-stretch">
          {/* Overview Main Bento Card */}
          {visibleTabs[0] && (() => {
            const ov = visibleTabs[0];
            const isActive = activeTab === ov.id;
            const idBadge = getDisplayId(d);
            const ovSub = config.bentoTabs
              ? `${(d?.property_type?.name ?? "PROPERTY").toUpperCase()} · ${txLabel}`
              : (firstMetric && typeof firstMetric.label !== "function" ? String(firstMetric.label) : "STATUS");
            const ovVal = config.bentoTabs
              ? listingPrice(d)
              : firstMetric
                ? (typeof firstMetric.valueAccessor === "function" ? firstMetric.valueAccessor(data) : String((data as Record<string, unknown>)[firstMetric.valueAccessor] ?? "—"))
                : (d?.status ?? "Active");

            return (
              <div className="col-lg-4">
                <button
                  type="button"
                  onClick={() => setActiveTab(ov.id)}
                  className={`w-100 h-100 text-start d-flex flex-column justify-content-between briksy-bento-tab${isActive ? " is-active" : ""}`}
                  style={{ padding: "16px 18px" }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-2 w-100">
                    <div className="d-flex align-items-center gap-3">
                      <span style={{ width: 32, height: 32, borderRadius: 8, background: isActive ? "rgba(255,255,255,0.14)" : "#f5f0e8", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                      </span>
                      <div>
                        <div className="fw-bold" style={{ fontSize: 13.5 }}>{ov.label}</div>
                        <div style={{ fontSize: 11, opacity: 0.7 }}>{config.bentoTabs ? "Specs, lifecycle & map" : "Specs & record summary"}</div>
                      </div>
                    </div>
                    {idBadge !== "—" && (
                      <span style={{ background: isActive ? "rgba(255,255,255,0.14)" : "#f5f0e8", borderRadius: 999, padding: "3px 9px", fontSize: 10.5, fontWeight: 600 }}>
                        {idBadge}
                      </span>
                    )}
                  </div>

                  <div style={{ height: 1, background: isActive ? "rgba(255,255,255,0.12)" : "#efe9e0", margin: "14px 0" }} />

                  <div className="d-flex align-items-end justify-content-between gap-2 w-100">
                    <div>
                      <div style={{ fontSize: 10, letterSpacing: "0.06em", opacity: 0.68, textTransform: "uppercase", fontWeight: 600 }}>
                        {ovSub}
                      </div>
                      <div className="fw-bold" style={{ fontSize: 17, marginTop: 2 }}>{ovVal}</div>
                    </div>
                    <span style={{ background: isActive ? "rgba(255,255,255,0.12)" : "#e8f5ee", color: isActive ? "#ffffff" : "#1f7a4c", borderRadius: 999, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      {config.bentoTabs ? `✓ ${checksPassed}/5 Verified` : (d?.status ?? "Overview")}
                    </span>
                  </div>
                </button>
              </div>
            );
          })()}

          {/* Secondary Bento Tab Cards */}
          <div className="col-lg-8">
            <div className="row g-3 h-100">
              {[...secondaryTabs]
                .sort((a, b) => {
                  const order = ["gallery", "media", "inquiries", "activity", "performance", "offers"];
                  const ai = order.indexOf(a.id);
                  const bi = order.indexOf(b.id);
                  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
                })
                .map((tab) => {
                  const isActive = activeTab === tab.id;
                  const isGallery = tab.id === "gallery" || tab.id === "media";
                  const isInquiries = tab.id === "inquiries";
                  const isActivity = tab.id === "activity";
                  const isPerf = tab.id === "performance";
                  const colClass = config.bentoTabs
                    ? (isGallery ? "col-md-7" : isInquiries ? "col-md-5" : isActivity ? "col-md-5" : isPerf ? "col-md-7" : "col-md-12")
                    : secondaryTabs.length === 1
                      ? "col-12"
                      : secondaryTabs.length === 3
                        ? "col-md-4"
                        : "col-md-6";
                  const label = isPerf ? "Performance" : tab.label;
                  const pillBg = isActive ? "rgba(255,255,255,0.16)" : "#f3eee6";
                  const pillColor = isActive ? "#ffffff" : "#5c4e41";
                  const subColor = isActive ? "rgba(255,255,255,0.72)" : "#7a6b5d";
                  const rightVal = isInquiries
                    ? enquiriesCount
                    : isActivity
                      ? activityCount
                      : tab.id === "staff" && d?.staff_count != null
                        ? d.staff_count
                        : tab.id === "properties" && d?.properties_count != null
                          ? d.properties_count
                          : tab.id === "projects" && d?.projects_count != null
                            ? d.projects_count
                            : "→";

                  return (
                    <div key={tab.id} className={colClass}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-100 h-100 text-start d-flex align-items-center justify-content-between gap-3 briksy-bento-tab${isActive ? " is-active" : ""}`}
                        style={{ padding: "14px 18px" }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold" style={{ fontSize: 13.5, color: isActive ? "#ffffff" : "#1f160d" }}>{label}</span>
                            {isGallery && (
                              <span style={{ background: pillBg, color: pillColor, borderRadius: 999, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{mediaTotal}</span>
                            )}
                            {isPerf && (
                              <span style={{ background: pillBg, color: pillColor, borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 600 }}>30d</span>
                            )}
                          </div>
                          <div style={{ fontSize: 11, color: subColor, marginTop: 2 }}>
                            {isGallery
                              ? `${photos.length} Photos · ${floorplans.length} Plan · ${videosCount} Video`
                              : isInquiries
                                ? "Customer enquiries"
                                : isActivity
                                  ? `Updated ${shortDate(d?.updated_at ?? d?.reviewed_at ?? d?.created_at)}`
                                  : isPerf
                                    ? "Views & engagement"
                                    : `View ${tab.label.toLowerCase()}`}
                          </div>
                        </div>

                        {isGallery ? (
                          <div className="d-flex align-items-center gap-1 flex-shrink-0">
                            {mediaThumbs.length > 0 ? mediaThumbs.map((url, idx) => (
                              <img key={idx} src={url} alt="" style={{ width: 34, height: 28, objectFit: "cover", borderRadius: 6, border: isActive ? "1px solid rgba(255,255,255,0.28)" : "1px solid #e6ddd2" }} />
                            )) : (
                              <span style={{ fontSize: 18, fontWeight: 700, color: isActive ? "#ffffff" : "#1f160d" }}>0</span>
                            )}
                          </div>
                        ) : isPerf ? (
                          <span style={{ fontSize: 18, fontWeight: 700, color: isActive ? "#ffffff" : "#1f160d" }}>{viewsCount}</span>
                        ) : (
                          <span style={{ fontSize: 17, fontWeight: 700, color: isActive ? "#ffffff" : "#1f160d" }}>
                            {rightVal}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Grid */}
      <div className="row g-5">
        {activeSections.map((section) => (
          <div key={section.id} className={`col-12 col-xl-${section.gridColumnSpan || 12}`}>
            <SectionRenderer
              config={section}
              data={data}
              onSelectTab={setActiveTab}
              onTriggerAction={triggerAction}
            />
          </div>
        ))}
        {activeSections.length === 0 && (
          <div className="col-12">
            <div className="card">
              <div className="card-body p-10 text-center text-muted">No sections configured for this tab.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
