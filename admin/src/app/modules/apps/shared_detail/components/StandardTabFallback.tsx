import type { ReactNode } from "react";
import SectionRenderer from "./SectionRenderer";
import TimelineWidget from "./sections/TimelineWidget";
import RelatedTable from "./sections/RelatedTable";
import BillingTabPanel from "./sections/BillingTabPanel";
import ProfileFieldsTabPanel from "./sections/ProfileFieldsTabPanel";
import { sharedEnquiriesSection } from "../core/standardDetailTabs";

type Props<T> = {
  tabId: string;
  tabLabel?: string;
  data: T | null;
  onTriggerAction?: (labelMatch: string) => void;
};

type TabRenderer<T> = (props: Props<T>) => ReactNode;

const STANDARD_TAB_RENDERERS: Record<string, TabRenderer<unknown>> = {
  activity: ({ data }) => (
    <TimelineWidget config={{ id: "activity_timeline", type: "timeline", title: "Activity Timeline" }} data={data} />
  ),
  enquiries: ({ data }) => (
    <RelatedTable config={sharedEnquiriesSection} data={(data ?? {}) as Record<string, unknown>} />
  ),
  billing: ({ data, onTriggerAction }) => <BillingTabPanel data={data} onTriggerAction={onTriggerAction} />,
  profile_fields: ({ data }) => <ProfileFieldsTabPanel data={data} />,
  notes: ({ data }) => (
    <SectionRenderer config={{ id: "notes", type: "notes", title: "Internal Notes" }} data={data} />
  ),
};

export default function StandardTabFallback<T>({ tabId, tabLabel, data, onTriggerAction }: Props<T>) {
  const renderer = STANDARD_TAB_RENDERERS[tabId];
  if (renderer) {
    return <>{renderer({ tabId, tabLabel, data, onTriggerAction })}</>;
  }
  return (
    <div className="briksy-d-card py-8 text-center">
      <div className="briksy-d-card-title mb-1">{tabLabel || "Section"}</div>
      <div style={{ fontSize: 13, color: "#7a6b5d" }}>
        Details for {tabLabel || "this section"} will appear here.
      </div>
    </div>
  );
}
