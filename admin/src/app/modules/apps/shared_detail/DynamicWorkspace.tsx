import { useEffect, useMemo, useRef, useState } from "react";
import type { DetailConfig, TableSectionConfig } from "./core/DetailTypes";
import WorkspaceHeader from "./components/WorkspaceHeader";
import SectionRenderer from "./components/SectionRenderer";
import CampaignJourneyCard from "./components/sections/CampaignJourneyCard";
import TimelineWidget from "./components/sections/TimelineWidget";
import RelatedTable from "./components/sections/RelatedTable";
import BillingTabPanel from "./components/sections/BillingTabPanel";
import ProfileFieldsTabPanel from "./components/sections/ProfileFieldsTabPanel";
import { listingSummaries } from "../shared_table/listingSummaries";
import { fetchInquiries } from "../../../services/features/inquiries/inquiry.slice";
import { inquiryConfig } from "../../../services/features/inquiries/inquiry.config";
import { store, type RootState } from "../../../services/store";
import { getDisplayId } from "../../../services/utils/displayId";
import type { RowAction } from "../shared_table/entity-list/table/EntityTable";
import { usePermissionAccess } from "../../auth";
import "./DetailWorkspace.css";

type BentoRecord = {
  id?: string | null;
  display_id?: string | null;
  generated_id?: string | null;
  status?: string;
  location_verified?: boolean;
  location_verified_at?: string | null;
  location_verifier?: { name?: string | null } | null;
  reviewer?: { name?: string | null } | null;
  organization?: { name?: string | null } | null;
  creator?: { name?: string | null } | null;
  agents?: Array<{ id?: string; name?: string }>;
  assigned_agents?: Array<{ id?: string; name?: string }>;
  price?: unknown;
  price_min?: unknown;
  amount?: unknown;
  pricing?: unknown;
  budget_min?: unknown;
  discount_value?: unknown;
  submitted_at?: string | null;
  created_at?: string | null;
  reviewed_at?: string | null;
  published_at?: string | null;
};

type Props<T> = {
  config: DetailConfig<T>;
  data: T | null;
  isLoading: boolean;
  error?: unknown;
  rowActions?: RowAction<T>[];
};

const fmtBannerDate = (val?: string | null) =>
  val ? new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : null;

// ponytail: Shared default detail tabs appended when missing; replace empty-tab card with real sections later.
const STANDARD_TABS: Array<{ id: string; label: string; aliases: string[] }> = [
  { id: "billing", label: "Billing", aliases: ["billing"] },
  { id: "enquiries", label: "Enquiries", aliases: ["enquiries", "inquiries", "enquir"] },
  { id: "emails", label: "Emails", aliases: ["emails", "email"] },
  { id: "support", label: "Support", aliases: ["support"] },
  { id: "activity", label: "Activity", aliases: ["activity"] },
  { id: "notes", label: "Notes", aliases: ["notes", "note"] },
  { id: "profile_fields", label: "Profile fields", aliases: ["profile_fields", "profile field"] },
];

const sharedEnquiriesSection: TableSectionConfig<Record<string, unknown>> = {
  id: "shared_enquiries",
  type: "table",
  title: "Related Enquiries",
  gridColumnSpan: 12,
  listingSummary: (rec) =>
    rec?.id && window.location.pathname.startsWith("/super-admin/") ? listingSummaries.inquiries : undefined,
  scopeFilters: (rec) => {
    if (!rec?.id) return {};
    if ("abn" in rec || "business_type" in rec) return { organization_id: rec.id };
    if ("organization_id" in rec && rec.organization_id && !("price" in rec)) return { organization_id: rec.organization_id };
    if ("email" in rec && "mobile_number" in rec) return { user_id: rec.id };
    return {};
  },
  fetchFn: (params, rec) => {
    if (!rec?.id) return;
    void store.dispatch(fetchInquiries(params));
  },
  dataSelector: (state: RootState) => state.inquiries.data,
  totalSelector: (state: RootState) => state.inquiries.total,
  columns: inquiryConfig.columns,
};

export default function DynamicWorkspace<T>({ config, data, isLoading, error, rowActions }: Props<T>) {
  const { hasPermission } = usePermissionAccess();
  const [activeTab, setActiveTab] = useState<string>(config.tabs[0]?.id || "");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const configuredTabs = useMemo(
    () => config.tabs.filter((tab) => !tab.showIf || (data && tab.showIf(data))),
    [config.tabs, data],
  );
  const visibleTabs = useMemo(() => {
    const missing = STANDARD_TABS.filter(
      (std) =>
        !configuredTabs.some(
          (t) =>
            t.id === std.id ||
            std.aliases.some((alias) => t.id.toLowerCase().includes(alias) || t.label.toLowerCase().includes(alias)),
        ),
    ).map((std) => ({ id: std.id, label: std.label, sections: [] as string[] }));
    return [...configuredTabs, ...missing];
  }, [configuredTabs]);

  const recordId = (data as BentoRecord | null)?.id;
  useEffect(() => {
    setActiveTab(visibleTabs[0]?.id || "");
    setSectionFilter("all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, recordId]);

  useEffect(() => {
    if (!visibleTabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(visibleTabs[0]?.id || "");
    }
  }, [activeTab, visibleTabs]);

  useEffect(() => {
    setSectionFilter("all");
    setFilterOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (!filterOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!filterRef.current?.contains(e.target as Node | null)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [filterOpen]);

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
  const sectionMap = new Map(config.sections.map((s) => [s.id, s]));
  const tabSections = (currentTabConfig?.sections ?? [])
    .map((id) => sectionMap.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s && (!s.showIf || s.showIf(data))));

  const findAction = (labelMatch: string) =>
    rowActions?.find(
      (a) =>
        a.label?.toLowerCase().includes(labelMatch.toLowerCase()) &&
        (!a.permission || hasPermission(a.permission)) &&
        (!a.showIf || a.showIf(data)),
    );
  const triggerAction = (labelMatch: string) => {
    const target =
      findAction(labelMatch) ??
      (labelMatch.toLowerCase() === "assign" ? findAction("edit") : undefined);
    target?.onClick?.(data);
  };
  const assignAction = findAction("assign");
  const editTarget = findAction("edit") ?? findAction("change status");
  const editTrigger = editTarget || assignAction ? triggerAction : undefined;
  const editLabel = editTarget?.label?.toLowerCase().includes("edit") ? "Edit" : editTarget?.label;

  const d = data as BentoRecord;
  const isOverview = activeTab === visibleTabs[0]?.id;
  const isPropertyWorkspace = Boolean(config.bentoTabs);
  const isPropertyOverview = Boolean(isPropertyWorkspace && isOverview);
  const startRaw = d?.submitted_at ?? d?.created_at ?? d?.published_at;
  const daysOnMarket = startRaw
    ? Math.max(1, Math.floor((Date.now() - new Date(startRaw).getTime()) / 86400000) + 1)
    : null;
  const reviewedStr = fmtBannerDate(d?.reviewed_at);
  const verifiedStr = fmtBannerDate(d?.location_verified_at);
  const publishedStr = fmtBannerDate(d?.published_at);
  const assignedCount = (d?.assigned_agents ?? d?.agents ?? []).length;
  const hasMonetaryField =
    "price" in d || "price_min" in d || "amount" in d || "pricing" in d || "budget_min" in d || "discount_value" in d;
  const actorLabel = d?.organization?.name || d?.creator?.name || null;

  const overviewFilterOptions = isPropertyOverview
    ? [
        { value: "all", label: "All sections" },
        { value: "hero", label: "Gallery preview" },
        { value: "listing", label: "Listing" },
        { value: "measurements", label: "Measurements & Features" },
        { value: "journey", label: "Campaign journey" },
        { value: "address", label: "Address" },
        { value: "publication", label: "Publication" },
        { value: "listed_by", label: "Listed by" },
        { value: "location", label: "Property location" },
      ]
    : [
        { value: "all", label: "All sections" },
        ...tabSections.map((s) => ({ value: s.id, label: s.title })),
      ];

  const activeFilterLabel = overviewFilterOptions.find((o) => o.value === sectionFilter)?.label ?? "All sections";
  const visibleSections =
    !isPropertyOverview && sectionFilter !== "all"
      ? tabSections.filter((s) => s.id === sectionFilter)
      : tabSections;

  const kpiSections = visibleSections.filter((s) => s.type === "kpis");
  const bodySections = visibleSections.filter((s) => s.type !== "kpis");
  const sideSections = bodySections.filter((s) => s.slot === "side");
  const mainSections = bodySections.filter((s) => s.slot !== "side");
  const hasSideRail = sideSections.length > 0;
  const showJourneyOutside = isOverview && !isPropertyOverview && !hasSideRail && configuredTabs.some((t) => t.id === "activity");
  const displayId = getDisplayId(d);

  const renderSection = (section: (typeof visibleSections)[number], passFilter = false) => (
    <SectionRenderer
      key={section.id}
      config={section}
      data={data}
      onSelectTab={setActiveTab}
      onTriggerAction={editTrigger}
      editActionLabel={editLabel}
      onEditAction={editTarget ? () => editTarget.onClick(data) : undefined}
      sectionFilter={passFilter ? sectionFilter : undefined}
    />
  );

  return (
    <div className="briksy-detail-shell d-flex flex-column gap-4">
      <WorkspaceHeader config={config.header} data={data} rowActions={rowActions} />

      {(d?.location_verified || reviewedStr || publishedStr) && (
        <div className="d-flex flex-column gap-3">
          {(d?.location_verified || reviewedStr) && (
            <div className="briksy-d-banner d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div className="d-flex align-items-start gap-2">
                <span style={{ color: "#1f7a4c" }}>✓</span>
                <div>
                  <div className="fw-semibold">
                    {d?.location_verified ? "Location Verified" : "Reviewed"}
                    {isPropertyWorkspace && daysOnMarket != null ? ` · Day ${daysOnMarket} on Market` : ""}
                  </div>
                  {(reviewedStr || verifiedStr) && (
                    <div style={{ fontSize: 12, color: "#4a3d31", marginTop: 2 }}>
                      {reviewedStr
                        ? `Reviewed${d?.reviewer?.name ? ` by ${d.reviewer.name}` : ""} on ${reviewedStr}`
                        : `Verified${d?.location_verifier?.name ? ` by ${d.location_verifier.name}` : ""} on ${verifiedStr}`}
                    </div>
                  )}
                </div>
              </div>
              {(assignAction || (isPropertyWorkspace && editTrigger)) && (
                <button
                  type="button"
                  onClick={() => triggerAction("Assign")}
                  style={{ background: "none", border: "none", padding: 0, fontSize: 12.5, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}
                >
                  {assignedCount > 0 ? "Manage agents" : "Assign agent"}
                </button>
              )}
            </div>
          )}

          {publishedStr && (
            <div className="briksy-d-banner d-flex align-items-center gap-2" style={{ color: "#2b2117" }}>
              <span>📅</span>
              <span>
                Published on {publishedStr}
                {d?.status === "Published" ? " · Active on marketplace" : d?.status ? ` · ${d.status}` : ""}
              </span>
            </div>
          )}
        </div>
      )}

      {visibleTabs.length > 1 && (
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderBottom: "1px solid #e6ddd2" }}>
          <div role="tablist" aria-label="Detail workspace sections" className="d-flex flex-wrap align-items-center gap-5">
            {visibleTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    background: "none",
                    border: "none",
                    borderBottom: isActive ? "2px solid #241a0f" : "2px solid transparent",
                    padding: "10px 2px",
                    marginBottom: -1,
                    fontSize: 13,
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#1f160d" : "#7a6b5d",
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {overviewFilterOptions.length > 2 && (
            <div ref={filterRef} style={{ position: "relative" }} className="pb-2">
              <button type="button" className="briksy-d-filter-btn" onClick={() => setFilterOpen((p) => !p)}>
                <span>{activeFilterLabel}</span>
                <span style={{ fontSize: 10, color: "#7a6b5d" }}>▾</span>
              </button>
              {filterOpen && (
                <div
                  className="shadow-sm"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 4px)",
                    minWidth: 190,
                    background: "#ffffff",
                    border: "1px solid #e6ddd2",
                    borderRadius: 10,
                    padding: 5,
                    zIndex: 1060,
                  }}
                >
                  {overviewFilterOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className="dropdown-item d-flex justify-content-between align-items-center rounded py-2 px-3"
                      style={{
                        fontSize: 12.5,
                        fontWeight: opt.value === sectionFilter ? 600 : 400,
                        background: opt.value === sectionFilter ? "#f5f0e8" : "transparent",
                      }}
                      onClick={() => { setSectionFilter(opt.value); setFilterOpen(false); }}
                    >
                      <span>{opt.label}</span>
                      {opt.value === sectionFilter && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {kpiSections.map((section) => renderSection(section))}

      {hasSideRail ? (
        <div
          className="briksy-detail-grid"
          style={mainSections.length === 0 ? { gridTemplateColumns: "1fr" } : undefined}
        >
          {mainSections.length > 0 && (
            <div className="briksy-detail-main">
              {mainSections.map((section) => renderSection(section))}
            </div>
          )}
          <div className="briksy-detail-side">
            {sideSections.map((section) => renderSection(section))}
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {bodySections.map((section) => (
            <div key={section.id} className={`col-12 col-lg-${section.gridColumnSpan || 12}`}>
              {renderSection(section, isPropertyOverview)}
            </div>
          ))}
          {showJourneyOutside && (
            <div className="col-12">
              <CampaignJourneyCard data={data} />
            </div>
          )}
          {visibleSections.length === 0 && (
            <div className="col-12">
              {activeTab === "activity" ? (
                <TimelineWidget config={{ id: "activity_timeline", type: "timeline", title: "Activity Timeline" }} data={data} />
              ) : activeTab === "enquiries" ? (
                <RelatedTable config={sharedEnquiriesSection} data={data as Record<string, unknown>} />
              ) : activeTab === "billing" ? (
                <BillingTabPanel data={data} onTriggerAction={editTrigger} />
              ) : activeTab === "profile_fields" ? (
                <ProfileFieldsTabPanel data={data} />
              ) : activeTab === "notes" ? (
                <SectionRenderer config={{ id: "notes", type: "notes", title: "Internal Notes" }} data={data} />
              ) : (
                <div className="briksy-d-card py-8 text-center">
                  <div className="briksy-d-card-title mb-1">{currentTabConfig?.label || "Section"}</div>
                  <div style={{ fontSize: 13, color: "#7a6b5d" }}>
                    Details for {currentTabConfig?.label || "this section"} will appear here.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {displayId !== "—" && (
        <div className="d-flex flex-wrap justify-content-between align-items-center pt-2" style={{ fontSize: 11.5, color: "#8c7d6e" }}>
          <span>{actorLabel ? `${actorLabel} · ` : ""}Record {displayId}</span>
          {hasMonetaryField && <span>AUD</span>}
        </div>
      )}
    </div>
  );
}
