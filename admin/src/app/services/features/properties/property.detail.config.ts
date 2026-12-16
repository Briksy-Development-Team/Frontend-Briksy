import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import React from "react";
import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import { getDisplayId } from "../../utils/displayId";
import PropertyOffersSection from "./PropertyOffersSection";
import { fetchInquiries } from "../inquiries/inquiry.slice";
import { inquiryConfig } from "../inquiries/inquiry.config";
import { store, type RootState } from "../../store";
import PropertyAnalyticsPanel from "./PropertyAnalyticsPanel";
import NearbyPlacesPanel from "./component/NearbyPlacesPanel";

const transactionStatusLabels: Record<string, string> = {
  BUY: "For Sale",
  LEASE: "For Rent",
  SOLD: "Sold",
  LEASED: "Leased",
};

export const propertyDetailConfig: DetailConfig<any> = {
  header: {
    titleAccessor: "title",
    subtitleAccessor: (data) => data?.full_address ?? data?.address ?? "—",
    badges: [
      {
        label: "status",
        color: (data) => {
          if (data?.status === "Published" || data?.status === "Approved") return "success";
          if (data?.status === "Rejected") return "danger";
          if (data?.status === "Archived") return "secondary";
          if (data?.status === "Pending Review") return "warning";
          return "warning";
        },
      },
      {
        label: (data) => (data?.location_verified ? "Location verified" : "Location unverified"),
        color: (data) => (data?.location_verified ? "success" : "warning"),
      },
    ],
    metrics: [
      {
        label: "Latitude",
        valueAccessor: (data) =>
          typeof data?.latitude === "number" ? data.latitude.toFixed(6) : "N/A",
      },
      {
        label: "Longitude",
        valueAccessor: (data) =>
          typeof data?.longitude === "number" ? data.longitude.toFixed(6) : "N/A",
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: ["property_info", "location_map", "nearby_places", "builder_info"],
    },
    {
      id: "gallery",
      label: "Gallery",
      sections: ["property_gallery", "floorplan_gallery", "video_gallery", "reels_gallery"],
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
      id: "property_info",
      type: "info",
      title: "Property Information",
      gridColumnSpan: 6,
      fields: [
        { label: "ID", accessor: (data) => getDisplayId(data), colSpan: 12 },
        { label: "Title", accessor: "title", colSpan: 6 },
        { label: "Status", accessor: "status", colSpan: 6 },
        { label: "Property Type", accessor: (data) => data?.property_type?.name ?? "—", colSpan: 6 },
        { label: "Property Category", accessor: (data) => data?.property_category ?? data?.property_type?.category ?? "—", colSpan: 6 },
        { label: "Price", accessor: (data) => data?.pricing_type === "estimated" && data?.price_min != null && data?.price_max != null ? `$${Number(data.price_min).toLocaleString()} – $${Number(data.price_max).toLocaleString()}` : data?.price != null ? `$${Number(data.price).toLocaleString()}` : "—", colSpan: 6 },
        { label: "Transaction / Listing Status", accessor: (data) => transactionStatusLabels[data?.transaction_status] ?? data?.transaction_status ?? "—", colSpan: 6 },
        { label: "Address", accessor: "address", colSpan: 6 },
        { label: "Address Line 1", accessor: "address_line_1", colSpan: 6 },
        { label: "Address Line 2", accessor: "address_line_2", colSpan: 6 },
        { label: "Full Address", accessor: "full_address", colSpan: 12 },
        { label: "Formatted Address", accessor: "formatted_address", colSpan: 12 },
        { label: "Suburb", accessor: "suburb", colSpan: 6 },
        { label: "State", accessor: "state", colSpan: 6 },
        { label: "Postcode", accessor: "postcode", colSpan: 6 },
        { label: "Country", accessor: "country", colSpan: 6 },
        { label: "Place ID", accessor: "place_id", colSpan: 12 },
        { label: "Location Verified", accessor: (data) => (data?.location_verified ? "Yes" : "No"), colSpan: 6 },
        { label: "Reviewer", accessor: (data) => data?.reviewer?.name ?? "—", colSpan: 6 },
        { label: "Reviewed On", accessor: (data) => data?.reviewed_at ?? "—", colSpan: 6 },
        { label: "Published On", accessor: (data) => data?.published_at ?? "—", colSpan: 6 },
        { label: "Rejection Reason", accessor: (data) => data?.rejection_reason ?? "—", colSpan: 12 },
      ],
    },
    {
      id: "builder_info",
      type: "info",
      title: "Builder / Organization",
      gridColumnSpan: 6,
      fields: [
        { label: "Organization", accessor: (data) => data?.organization?.name ?? "—", colSpan: 6 },
        { label: "Assigned Agent(s)", accessor: (data) => Array.isArray(data?.agents) && data.agents.length ? data.agents.map((agent: any) => agent.name || agent.email || "Unnamed agent").join(", ") : "No agents assigned", colSpan: 12 },
        { label: "Creator", accessor: (data) => data?.creator?.name ?? "—", colSpan: 6 },
        { label: "Creator Email", accessor: (data) => data?.creator?.email ?? "—", colSpan: 6 },
        { label: "Rating", accessor: (data) => data?.rating ?? "—", colSpan: 6 },
      ],
    },
    {
      id: "location_map",
      type: "map",
      title: "Location Map",
      gridColumnSpan: 12,
      latAccessor: "latitude",
      lngAccessor: "longitude",
    },
    {
      id: "nearby_places",
      type: "custom",
      title: "Nearby Schools & Child Care",
      gridColumnSpan: 12,
      showIf: (data) => data?.latitude != null && data?.longitude != null,
      component: ({ data }) => React.createElement(NearbyPlacesPanel, { data }),
    },
    {
      id: "property_gallery",
      type: "gallery",
      title: "Image Gallery",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (Array.isArray(data?.images) ? data.images.map((image: any) => image.url).filter(Boolean) : []),
    },
    {
      id: "floorplan_gallery",
      type: "gallery",
      title: "Floor Plan",
      gridColumnSpan: 12,
      showIf: (data) => Boolean(data?.floorplan?.url),
      imagesAccessor: (data) => (data?.floorplan?.url ? [data.floorplan.url] : []),
    },
    {
      id: "video_gallery",
      type: "gallery",
      title: "Video Gallery",
      mediaType: "video",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (Array.isArray(data?.videos) ? data.videos.map((video: any) => video.url).filter(Boolean) : []),
    },
    {
      id: "reels_gallery",
      type: "gallery",
      title: "Marketing Reels",
      mediaType: "video",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (Array.isArray(data?.shorts) ? data.shorts.map((reel: any) => reel.url).filter(Boolean) : []),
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
