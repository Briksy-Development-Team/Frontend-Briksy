import { useEffect, useState } from "react";
import type { DetailConfig } from "./core/DetailTypes";
import WorkspaceHeader from "./components/WorkspaceHeader";
import SectionRenderer from "./components/SectionRenderer";
import PinterestTabBar, { type PinterestTabItem } from "./components/PinterestTabBar";
import CampaignJourneyCard from "./components/sections/CampaignJourneyCard";
import { getDisplayId } from "../../../services/utils/displayId";
import type { RowAction } from "../shared_table/entity-list/table/EntityTable";
import { usePermissionAccess } from "../../auth";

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
  const { hasPermission } = usePermissionAccess();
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

  const findAction = (labelMatch: string) =>
    rowActions?.find(
      (a) =>
        a.label?.toLowerCase().includes(labelMatch.toLowerCase()) &&
        (!a.permission || hasPermission(a.permission)) &&
        (!a.showIf || a.showIf(data)),
    );
  const triggerAction = (labelMatch: string) => {
    findAction(labelMatch)?.onClick?.(data);
  };
  const editTarget = findAction("edit") ?? findAction("change status");
  const editTrigger = editTarget ? triggerAction : undefined;
  const editLabel = editTarget?.label?.toLowerCase().includes("edit") ? "Edit" : editTarget?.label;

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
  const timelineList = Array.isArray(d?.timeline_events) ? d.timeline_events : [];
  const approvalList = Array.isArray((d as Record<string, unknown>)?.approval_events)
    ? ((d as Record<string, unknown>).approval_events as unknown[])
    : [];
  const fallbackActivityCount = [
    d?.created_at,
    d?.reviewed_at,
    (d as Record<string, unknown>)?.published_at,
    d?.updated_at && d.updated_at !== d.created_at ? d.updated_at : null,
  ].filter(Boolean).length;
  const activityCount = timelineList.length || approvalList.length || fallbackActivityCount;
  const enquiriesCount = Number(d?.inquiries_count ?? d?.enquiries_count ?? 0);
  const viewsCount = Number(d?.views_count ?? d?.analytics_summary?.views ?? 0);
  const checksPassed = [Boolean(d?.title), Boolean(d?.full_address ?? d?.address), Boolean(d?.location_verified), Boolean(d?.reviewer?.name || d?.status === "Approved" || d?.status === "Published"), d?.status === "Published"].filter(Boolean).length;
  const txLabel = d?.transaction_status === "LEASE" ? "FOR RENT" : d?.transaction_status === "SOLD" ? "SOLD" : d?.transaction_status === "LEASED" ? "LEASED" : "FOR SALE";
  const firstMetric = config.header.metrics?.find((m) => !m.showIf || m.showIf(data));
  const extraRec = d as Record<string, unknown>;
  const tabOrder = ["overview", "gallery", "media", "inquiries", "activity", "performance", "documents", "offers"];
  const orderedTabs = [...visibleTabs].sort((a, b) => {
    const ai = tabOrder.indexOf(a.id);
    const bi = tabOrder.indexOf(b.id);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const pinterestTabs: PinterestTabItem[] = orderedTabs.map((tab) => {
    if (tab.id === visibleTabs[0]?.id) {
      const idBadge = getDisplayId(d);
      const ovSub = config.bentoTabs
        ? `${(d?.property_type?.name ?? "PROPERTY").toUpperCase()} · ${txLabel}`
        : firstMetric && typeof firstMetric.label !== "function"
          ? String(firstMetric.label)
          : "STATUS";
      const ovVal = config.bentoTabs
        ? listingPrice(d)
        : firstMetric
          ? typeof firstMetric.valueAccessor === "function"
            ? firstMetric.valueAccessor(data)
            : String(extraRec[firstMetric.valueAccessor] ?? "—")
          : d?.status ?? "Active";
      return {
        id: tab.id,
        label: tab.label,
        subtitle: config.bentoTabs ? "Specs, lifecycle & map" : "Specs & record summary",
        variant: "overview",
        badge: idBadge !== "—" ? idBadge : undefined,
        keyLabel: ovSub,
        keyValue: ovVal,
        statusText: config.bentoTabs ? `✓ ${checksPassed}/5 Verified` : d?.status ?? "Overview",
      };
    }

    if (tab.id === "gallery" || tab.id === "media") {
      return {
        id: tab.id,
        label: tab.label,
        subtitle: `${photos.length} Photos · ${floorplans.length} Plan · ${videosCount} Video`,
        variant: "gallery",
        count: mediaTotal,
        images: mediaThumbs,
      };
    }

    if (tab.id === "performance") {
      const rawSeries = Array.isArray((d?.analytics_summary as { series?: Array<{ views?: number }> } | undefined)?.series)
        ? (d?.analytics_summary as { series: Array<{ views?: number }> }).series.map((s) => Number(s.views ?? 0))
        : undefined;
      return {
        id: tab.id,
        label: "Performance",
        subtitle: "Views & engagement",
        variant: "performance",
        badge: "30d",
        count: viewsCount,
        sparkline: rawSeries,
      };
    }

    if (tab.id === "activity") {
      const updatedText = `Updated ${shortDate(d?.updated_at ?? d?.reviewed_at ?? d?.created_at)}`;
      const timeline = Array.isArray(d?.timeline_events)
        ? (d.timeline_events as Array<{ label?: string; title?: string; created_at?: string }>)
        : [];
      const activityItems = timeline.length
        ? timeline.slice(0, 2).map((ev, i) => ({
            text: [ev.label ?? ev.title ?? "Event", ev.created_at ? shortDate(ev.created_at) : ""].filter(Boolean).join(" · "),
            dotColor: i === 0 ? "#1f7a4c" : "#b4690e",
          }))
        : [
            { text: `${d?.status ?? "Created"} · ${shortDate(d?.reviewed_at ?? d?.created_at)}`, dotColor: "#1f7a4c" },
            { text: d?.reviewer?.name ? `Approved by ${d.reviewer.name}` : updatedText, dotColor: "#b4690e" },
          ];
      return {
        id: tab.id,
        label: tab.label,
        subtitle: updatedText,
        variant: "activity",
        count: activityCount,
        activityItems,
      };
    }

    if (tab.id === "documents") {
      return {
        id: tab.id,
        label: tab.label,
        variant: "documents",
        count: Array.isArray(extraRec.documents) ? extraRec.documents.length : undefined,
        tags: ["Contract", "Compliance", "Records"],
      };
    }

    const tabCount =
      tab.id === "inquiries"
        ? enquiriesCount
        : tab.id === "staff" && (d?.staff_count ?? extraRec.staff_members_count) != null
          ? Number(d?.staff_count ?? extraRec.staff_members_count)
          : tab.id === "properties" && (d?.properties_count ?? extraRec.property_count) != null
            ? Number(d?.properties_count ?? extraRec.property_count)
            : tab.id === "services" && (d?.services_count ?? extraRec.service_count) != null
              ? Number(d?.services_count ?? extraRec.service_count)
              : tab.id === "projects" && (d?.projects_count ?? extraRec.builder_project_count) != null
                ? Number(d?.projects_count ?? extraRec.builder_project_count)
                : null;

    const subMap: Record<string, string> = {
      inquiries: "Customer enquiries",
      staff: "Team members",
      properties: "Listed properties",
      services: "Active services",
      projects: "Builder projects",
      permissions: "Roles & access",
      emails: "Communication log",
      notes: "Internal notes",
      variants: "Design options",
    };

    return {
      id: tab.id,
      label: tab.label,
      subtitle: subMap[tab.id] ?? `View ${tab.label.toLowerCase()}`,
      variant: "metric",
      count: tabCount,
    };
  });

  return (
    <div className="d-flex flex-column gap-5" style={{ fontFamily: "Inter, Helvetica, sans-serif" }}>
      <WorkspaceHeader config={config.header} data={data} rowActions={rowActions} />

      <PinterestTabBar tabs={pinterestTabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === visibleTabs[0]?.id && visibleTabs.some((t) => t.id === "activity") && (
        <CampaignJourneyCard data={data} />
      )}

      {/* Main Content Grid */}
      <div className="row g-5">
        {activeSections.map((section) => (
          <div key={section.id} className={`col-12 col-xl-${section.gridColumnSpan || 12}`}>
            <SectionRenderer
              config={section}
              data={data}
              onSelectTab={setActiveTab}
              onTriggerAction={editTrigger}
              editActionLabel={editLabel}
              onEditAction={editTarget ? () => editTarget.onClick(data) : undefined}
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
