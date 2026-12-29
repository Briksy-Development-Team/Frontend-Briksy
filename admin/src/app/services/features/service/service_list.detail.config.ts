import { createElement } from "react";
import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import { ServiceAreaMapPreview } from "./component/ServiceAreaMapPreview";
import { LocationMapCard } from "../../../modules/apps/shared_detail/components/sections/MapWidget";
import { getDisplayId } from "../../utils/displayId";

export const serviceDetailConfig: DetailConfig<any> = {
  header: {
    titleAccessor: "name",
    idAccessor: (data) => getDisplayId(data),
    coverAccessor: (data) => {
      const first = data?.images?.[0];
      return typeof first === "string" ? first : first?.url ?? null;
    },
    eyebrowAccessor: (data) =>
      ["SERVICE", data?.category, data?.organization?.name].filter(Boolean).map((s) => String(s).toUpperCase()).join(" · "),
    subtitleAccessor: (data) => data?.organization?.name ?? data?.category ?? "—",
    badges: [
      {
        label: (data) => data?.status ?? (data?.is_active == null ? "—" : data.is_active ? "Active" : "Inactive"),
        color: (data) => (data?.status === "active" || data?.is_active ? "success" : "warning"),
      },
    ],
    metrics: [
      {
        label: "Category",
        valueAccessor: (data) => data?.category || "—",
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: ["service_info", "service_area_map"],
    },
    {
      id: "gallery",
      label: "Gallery",
      sections: ["service_gallery", "service_video_gallery", "service_reels_gallery"],
    },
    {
      id: "activity",
      label: "Activity",
      sections: ["activity_timeline"],
    },
    {
      id: "emails",
      label: "Emails",
      sections: ["email_history"],
    },
  ],
  sections: [
    {
      id: "service_info",
      type: "info",
      title: "Service Information",
      gridColumnSpan: 8,
      fields: [
        { label: "ID", accessor: (data) => getDisplayId(data), colSpan: 6 },
        { label: "Name", accessor: "name", colSpan: 6 },
        { label: "Category", accessor: "category", colSpan: 6 },
        { label: "Organization", accessor: (data) => data?.organization?.name ?? null, colSpan: 6 },
        { label: "Service Area", accessor: "service_area", colSpan: 6 },
        { label: "Status", accessor: (data) => data?.status ?? (data?.is_active == null ? "—" : data.is_active ? "Active" : "Inactive"), colSpan: 6 },
        { label: "Description", accessor: "description", colSpan: 12 },
      ],
    },
    {
      id: "service_area_map",
      type: "custom",
      bare: true,
      title: "Location Map",
      gridColumnSpan: 4,
      component: ({ data, onTriggerAction }) => {
        const areaText = data?.service_area?.trim?.() || "";
        const hasArea = Boolean(data?.service_area_geometry || areaText);
        return createElement(LocationMapCard, {
          title: "Location Map",
          isPinned: hasArea,
          shortLocation: areaText || data?.organization?.name,
          targetLabel: areaText || data?.name || "service area",
          onEdit: onTriggerAction ? () => onTriggerAction("Edit") : undefined,
          pinnedContent: createElement(ServiceAreaMapPreview, {
            serviceArea: data?.service_area,
            geometry: data?.service_area_geometry ?? null,
            height: 250,
          }),
        });
      },
    },
    {
      id: "activity_timeline",
      type: "timeline",
      title: "Recent Activity",
      gridColumnSpan: 12,
    },
    {
      id: "service_gallery",
      type: "gallery",
      title: "Image Gallery",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (data?.images ?? [])
        .map((image: any) => typeof image === "string" ? image : image?.url)
        .filter(Boolean),
    },
    {
      id: "service_video_gallery",
      type: "gallery",
      title: "Video Gallery",
      mediaType: "video",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (data?.videos ?? [])
        .map((video: any) => typeof video === "string" ? video : video?.url)
        .filter(Boolean),
    },
    {
      id: "service_reels_gallery",
      type: "gallery",
      title: "Marketing Reels",
      mediaType: "video",
      gridColumnSpan: 12,
      imagesAccessor: (data) => (data?.shorts ?? [])
        .map((reel: any) => typeof reel === "string" ? reel : reel?.url)
        .filter(Boolean),
    },
    {
      id: "email_history",
      type: "emails",
      title: "Email History",
      gridColumnSpan: 12,
    },
  ],
};
