import type { ListingSummary } from "../../shared_table/hooks/useListingSummary";
import type { ReactNode } from "react";
import type { QueryParams, Column, RowAction } from "../../shared_table/entity-list/EntityList";

export type SectionType = "info" | "table" | "timeline" | "emails" | "gallery" | "map" | "notes" | "kpis" | "custom";

// Base config for all sections
export interface BaseSectionConfig {
  id: string;
  title: string;
  type: SectionType;
  gridColumnSpan?: number; // e.g. 6 or 12 for half/full width
  slot?: "main" | "side";
  showIf?: (data: any) => boolean;
}

// Config for "info" sections (Key-Value cards)
export interface InfoSectionConfig<T> extends BaseSectionConfig {
  type: "info";
  fields: Array<{
    label: string;
    accessor: Extract<keyof T, string> | ((data: T) => ReactNode);
    colSpan?: number; // For layout inside the card
  }>;
  footerFields?: Array<{
    label: string;
    accessor: Extract<keyof T, string> | ((data: T) => ReactNode);
  }>;
}

// Config for "table" sections (Embedded dynamic tables)
export interface TableSectionConfig<T> extends BaseSectionConfig {
  listingSummary?: (data: T) => ListingSummary | undefined;
  scopeFilters?: (data: T) => Record<string, unknown>;
  type: "table";
  // The fetch function for the related table
  fetchFn: (params: QueryParams, data: T) => void;
  // Selector to get data and total from Redux store
  dataSelector: (state: any, data?: T) => any[];
  totalSelector: (state: any, data?: T) => number;
  columns: Column<any>[];
  filtersConfig?: any;
  enableRowClick?: boolean;
  getRowLink?: (row: any) => string;
  rowActions?: RowAction<any>[];
}

// Config for "timeline" sections
export interface TimelineSectionConfig extends BaseSectionConfig {
  type: "timeline";
  // API specific things will go here later
}

// Config for "emails" sections
export interface EmailsSectionConfig extends BaseSectionConfig {
  type: "emails";
}

// Config for "gallery" sections
export interface GallerySectionConfig<T> extends BaseSectionConfig {
  type: "gallery";
  imagesAccessor: Extract<keyof T, string> | ((data: T) => string[]);
  mediaType?: "image" | "video";
}

// Config for "map" sections
export interface MapSectionConfig<T> extends BaseSectionConfig {
  type: "map";
  latAccessor: Extract<keyof T, string> | ((data: T) => number);
  lngAccessor: Extract<keyof T, string> | ((data: T) => number);
  mapHeight?: number;
}

// Config for "notes" sections
export interface NotesSectionConfig extends BaseSectionConfig {
  type: "notes";
}

// Config for "custom" sections
export interface CustomSectionConfig<T> extends BaseSectionConfig {
  type: "custom";
  bare?: boolean;
  component: (props: {
    data: T;
    onSelectTab?: (tabId: string) => void;
    onTriggerAction?: (labelMatch: string) => void;
    sectionFilter?: string;
  }) => ReactNode;
}

export interface KpiSectionConfig<T> extends BaseSectionConfig {
  type: "kpis";
  items: Array<{
    label: string | ((data: T) => string);
    value: (data: T) => ReactNode;
    sublabel?: string | ((data: T) => string);
    tone?: "green" | "teal" | "blue" | "amber";
    icon?: ReactNode;
  }>;
}

export type SectionConfig<T> =
  | InfoSectionConfig<T>
  | TableSectionConfig<T>
  | TimelineSectionConfig
  | EmailsSectionConfig
  | GallerySectionConfig<T>
  | MapSectionConfig<T>
  | NotesSectionConfig
  | KpiSectionConfig<T>
  | CustomSectionConfig<T>;

export type DetailConfig<T> = {
  bentoTabs?: boolean;
  header: {
    titleAccessor: Extract<keyof T, string> | ((data: T) => ReactNode);
    subtitleAccessor?: Extract<keyof T, string> | ((data: T) => ReactNode);
    avatarAccessor?: Extract<keyof T, string> | ((data: T) => string | undefined);
    coverAccessor?: Extract<keyof T, string> | ((data: T) => string | undefined | null);
    idAccessor?: (data: T) => string;
    eyebrowAccessor?: (data: T) => string;
    priceAccessor?: (data: T) => { label: string; value: string } | null;
    badges?: Array<{
      label: Extract<keyof T, string> | ((data: T) => string);
      color: "primary" | "success" | "warning" | "danger" | "info" | "secondary" | ((data: T) => string);
      showIf?: (data: T) => boolean;
    }>;
    metrics?: Array<{
      label: string | ((data: T) => ReactNode);
      valueAccessor: Extract<keyof T, string> | ((data: T) => ReactNode);
      showIf?: (data: T) => boolean;
    }>;
  };
  tabs: Array<{
    id: string;
    label: string;
    sections: string[]; // Section IDs mapping
    showIf?: (data: T) => boolean;
  }>;
  sections: SectionConfig<T>[];
};
