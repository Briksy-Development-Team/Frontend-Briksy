import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import React from "react";
import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import { getDisplayId } from "../../utils/displayId";
import PropertyOffersSection from "./PropertyOffersSection";
import { fetchInquiries } from "../inquiries/inquiry.slice";
import { inquiryConfig } from "../inquiries/inquiry.config";
import { store, type RootState } from "../../store";
import PropertyAnalyticsPanel from "./PropertyAnalyticsPanel";
import PropertyOverviewPanel from "./PropertyOverviewPanel";

const transactionStatusLabels: Record<string, string> = {
  BUY: "For Sale",
  LEASE: "For Rent",
  SOLD: "Sold",
  LEASED: "Leased",
};

const formatPrice = (data: any) =>
  data?.pricing_type === "estimated" && data?.price_min != null && data?.price_max != null
    ? `$${Number(data.price_min).toLocaleString()} – $${Number(data.price_max).toLocaleString()}`
    : data?.price != null
      ? `$${Number(data.price).toLocaleString()}`
      : null;

export const propertyDetailConfig: DetailConfig<any> = {
  bentoTabs: true,
  header: {
    titleAccessor: "title",
    idAccessor: (data) => getDisplayId(data),
    coverAccessor: (data) => data?.images?.[0]?.url ?? data?.floorplan?.url ?? null,
    eyebrowAccessor: (data) =>
      [
        data?.property_type?.name ?? "PROPERTY",
        data?.property_category ?? data?.property_type?.category ?? "RESIDENTIAL",
        (data?.transaction_status && transactionStatusLabels[data.transaction_status]) ?? data?.transaction_status ?? "FOR SALE",
        data?.country ?? "AUSTRALIA",
      ]
        .filter(Boolean)
        .map((s) => String(s).toUpperCase())
        .join(" · "),
    sublineAccessor: (data) => {
      const org = data?.organization?.name ? `Listed by ${data.organization.name}` : null;
      const rev = data?.reviewer?.name
        ? `Reviewed by ${data.reviewer.name}${data?.reviewed_at ? ` on ${new Date(data.reviewed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}` : ""}`
        : null;
      return [org, rev].filter(Boolean).join(" · ") || data?.full_address || data?.address || "—";
    },
    priceAccessor: (data) => {
      const value = formatPrice(data);
      return value ? { label: "Listing Price", value } : null;
    },
    subtitleAccessor: (data) => data?.full_address ?? data?.address ?? "—",
    badges: [
      {
        label: "status",
        color: (data) => {
          if (data?.status === "Published" || data?.status === "Approved") return "success";
          if (data?.status === "Rejected") return "danger";
          if (data?.status === "Archived") return "secondary";
          return "warning";
        },
      },
      {
        label: (data) => (data?.location_verified ? "✓ Location verified" : "Location unverified"),
        color: (data) => (data?.location_verified ? "success" : "warning"),
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: ["property_overview"],
    },
    {
      id: "gallery",
      label: "Gallery",
      sections: ["property_gallery"],
    },
    {
      id: "performance",
      label: "Performance & Insights",
      sections: ["property_analytics"],
    },
    {
      id: "inquiries",
      label: "Enquiries",
      sections: ["property_inquiries"],
    },
    {
      id: "activity",
      label: "Activity",
      sections: ["activity_timeline"],
    },
    {
      id: "offers",
      label: "Offers",
      sections: ["exclusive_offers"],
      showIf: (data) => Array.isArray(data?.briksy_exclusive_offers) && data.briksy_exclusive_offers.length > 0,
    },
  ],
  sections: [
    {
      id: "property_overview",
      type: "custom",
      bare: true,
      title: "Overview",
      gridColumnSpan: 12,
      component: (props) => React.createElement(PropertyOverviewPanel, props),
    },
    {
      id: "property_gallery",
      type: "gallery",
      title: "Image Gallery",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (Array.isArray(data?.images) ? data.images.map((image: any) => image.url).filter(Boolean) : []),
    },
    {
      id: "property_inquiries",
      listingSummary: (data) => data?.id && window.location.pathname.startsWith("/super-admin/")
        ? listingSummaries.inquiries
        : undefined,
      scopeFilters: (data) => ({ property_listing_id: data?.id }),
      type: "table",
      title: "Related Enquiries",
      gridColumnSpan: 12,
      fetchFn: (params, data) => {
        if (!data?.id) {
          return;
        }

        void store.dispatch(fetchInquiries(params));
      },
      dataSelector: (state: RootState) => state.inquiries.data,
      totalSelector: (state: RootState) => state.inquiries.total,
      columns: inquiryConfig.columns,
    },
    {
      id: "property_analytics",
      type: "custom",
      bare: true,
      title: "Property Performance",
      gridColumnSpan: 12,
      component: (props) => React.createElement(PropertyAnalyticsPanel, { data: props.data }),
    },
    {
      id: "activity_timeline",
      type: "timeline",
      title: "Status History",
      gridColumnSpan: 12,
    },
    {
      id: "exclusive_offers",
      type: "custom",
      title: "Promotional Offers",
      gridColumnSpan: 12,
      showIf: (data) => Array.isArray(data?.briksy_exclusive_offers) && data.briksy_exclusive_offers.length > 0,
      component: (props) => React.createElement(PropertyOffersSection, { data: props.data }),
    },
  ],
};
