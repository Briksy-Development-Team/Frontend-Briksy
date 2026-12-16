import { useCallback, useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { SearchFilterBar, type SearchFilterField } from "../../modules/apps/shared_table/entity-list/components/header/SearchFilterBar";
import PropertyMap from "../../services/features/maps/PropertyMap";
import PropertyMapPopup from "../../services/features/maps/PropertyMapPopup";
import { fetchPropertyMapApi } from "../../services/features/maps/property-map.api";
import type { PropertyMapFilters, PropertyMapItem } from "../../services/features/maps/property-map.types";
import { useRoleAccess } from "../../modules/auth";
import { AUSTRALIAN_STATES } from "../../utils/australianState";

const DEFAULT_FILTERS: PropertyMapFilters = {
  status: "",
  organization: "",
  verified: "",
  country: "",
  state: "",
  city: "",
  property_type: "",
};

const getVisibleFilterCount = (filters: PropertyMapFilters) =>
  Object.values(filters).filter((value) => value !== undefined && value !== null && value !== "").length;

const PropertyMapPage = () => {
  const { isSuperAdmin } = useRoleAccess();
  const portalBase: "/super-admin" | "/admin" = isSuperAdmin ? "/super-admin" : "/admin";
  const [properties, setProperties] = useState<PropertyMapItem[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<PropertyMapItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({ search: "", ...(DEFAULT_FILTERS as Record<string, string>) });
  const [filters, setFilters] = useState<PropertyMapFilters>(DEFAULT_FILTERS);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchPropertyMapApi({
        search: search.trim() || undefined,
        filters,
      });

      setProperties(items);
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "Failed to load property map data.");
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters, search]);

  useEffect(() => {
    void loadProperties();
  }, [filters, refreshCounter, search, loadProperties]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadProperties();
    }, 60000);

    return () => window.clearInterval(interval);
  }, [loadProperties]);

  useEffect(() => {
    if (selectedProperty && !properties.some((item) => item.id === selectedProperty.id)) {
      setSelectedProperty(null);
    }
  }, [properties, selectedProperty]);

  const activeFilterCount = useMemo(() => getVisibleFilterCount(filters), [filters]);

  const clearFilters = () => {
    setDraft({ search: "", ...(DEFAULT_FILTERS as Record<string, string>) });
    setSearch("");
    setFilters(DEFAULT_FILTERS);
  };

  const applyFilters = () => {
    const { search: nextSearch = "", ...nextFilters } = draft;
    setSearch(nextSearch);
    setFilters(nextFilters as PropertyMapFilters);
  };

  const mapFilterFields: SearchFilterField[] = [
    { key: "search", label: "Search", type: "search", span: 2, placeholder: "Property number, name, organization, city..." },
    { key: "status", label: "Status", type: "select", options: [{ label: "All", value: "" }, "Approved", "Pending Review", "Rejected", "Published", "Archived", "Draft"] },
    { key: "verified", label: "Verified", type: "select", options: [{ label: "All", value: "" }, { label: "Verified", value: "1" }, { label: "Unverified", value: "0" }] },
    { key: "state", label: "State", type: "select", options: [{ label: "All states", value: "" }, ...AUSTRALIAN_STATES.map(([value, label]) => ({ label, value }))] },
    { key: "country", label: "Country", placeholder: "e.g. Australia" },
    { key: "city", label: "City", placeholder: "Filter by city..." },
    { key: "organization", label: "Organization", placeholder: "Filter by organization..." },
    { key: "property_type", label: "Property Type", placeholder: "e.g. House, Apartment" },
  ];

  const propertyCount = properties.length;

  return (
    <Content>
      <PageHeader title="Property Map" subtitle="Super admin property coverage" />

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex flex-wrap gap-2">
          <span className="badge badge-light-primary">{propertyCount} properties</span>
          {activeFilterCount > 0 ? <span className="badge badge-light">{activeFilterCount} filters</span> : null}
          {search ? <span className="badge badge-light-info">Search: {search}</span> : null}
        </div>

        <button type="button" className="btn btn-light" onClick={() => setRefreshCounter((value) => value + 1)}>
          <i className="bi bi-arrow-clockwise me-2" />
          Refresh
        </button>
      </div>

      <SearchFilterBar
        fields={mapFilterFields}
        values={draft}
        onChange={setDraft}
        onApply={applyFilters}
        onReset={clearFilters}
      />

      {loading ? <div className="alert alert-light">Loading property map...</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {!loading && !error && properties.length === 0 ? (
        <div className="alert alert-light">No properties found for the current filters.</div>
      ) : null}

      <div className="position-relative">
        <PropertyMap
          properties={properties}
          filters={filters}
          onMarkerClick={(property) => setSelectedProperty(property)}
          height={720}
        />

        {selectedProperty ? (
          <PropertyMapPopup
            property={selectedProperty}
            portalBase={portalBase}
            onClose={() => setSelectedProperty(null)}
          />
        ) : null}
      </div>
    </Content>
  );
};

export default PropertyMapPage;
