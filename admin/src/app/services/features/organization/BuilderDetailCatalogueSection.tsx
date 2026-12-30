import { useMemo } from "react";
import { EntityList, type Column } from "../../../modules/apps/shared_table/entity-list/EntityList";
import { useServerListing } from "../../../modules/apps/shared_table/hooks/useServerListing";

type BuilderDetailKind = "home-designs" | "inclusion-packages" | "display-homes" | "house-land-packages" | "builder-enquiries";

type BuilderDetailRecord = {
  id: string;
  name?: string;
  reference?: string | null;
  type?: string | null;
  status?: string | null;
  email?: string | null;
  enquiry_type?: string | null;
  suburb?: string | null;
  total_price?: string | number | null;
  created_at?: string | null;
};

const endpointFor = (kind: BuilderDetailKind) => `/super-admin/${kind}`;

const titleFor = (kind: BuilderDetailKind) => ({
  "home-designs": "Home Designs",
  "inclusion-packages": "Home Design Packages",
  "display-homes": "Display Home",
  "house-land-packages": "House & Land Packages",
  "builder-enquiries": "Builder Enquiries",
}[kind]);

const columnsFor = (kind: BuilderDetailKind): Column<BuilderDetailRecord>[] => {
  if (kind === "home-designs") {
    return [
      { Header: "Name", accessor: "name" },
      { Header: "Reference", accessor: "reference" },
      { Header: "Status", accessor: "status" },
    ];
  }

  if (kind === "inclusion-packages") {
    return [
      { Header: "Name", accessor: "name" },
      { Header: "Type", accessor: "type" },
      { Header: "Status", accessor: "status" },
    ];
  }

  if (kind === "builder-enquiries") {
    return [
      { Header: "Name", accessor: "name" },
      { Header: "Email", accessor: "email" },
      { Header: "Type", accessor: "enquiry_type" },
      { Header: "Status", accessor: "status" },
    ];
  }

  return [
    { Header: "Name", accessor: "name" },
    { Header: "Suburb", accessor: "suburb" },
    { Header: "Status", accessor: "status" },
    ...(kind === "house-land-packages" ? [{ Header: "Total price", accessor: "total_price" } as Column<BuilderDetailRecord>] : []),
  ];
};

export default function BuilderDetailCatalogueSection({ data, kind }: { data: { id?: string }; kind: BuilderDetailKind }) {
  const organizationId = data?.id ?? "";
  const listing = useServerListing<BuilderDetailRecord>(
    organizationId ? endpointFor(kind) : undefined,
    { filters: { organization_id: organizationId } },
  );
  const columns = useMemo(() => columnsFor(kind), [kind]);
  const rowLink = kind === "builder-enquiries" ? undefined : (row: BuilderDetailRecord) => `/super-admin/${kind}/${row.id}`;

  if (listing.error) {
    return <div className="alert alert-warning mb-0">{listing.error}</div>;
  }

  return (
    <EntityList
      entityName={titleFor(kind).toLowerCase()}
      data={listing.rows}
      total={listing.total}
      params={listing.params}
      onParamsChange={listing.handleParamsChange}
      columns={columns}
      hideSummaryFilters
      profileType="none"
      storageKey={`organization-${kind}-columns`}
      enableRowClick={kind !== "builder-enquiries"}
      getRowLink={rowLink}
    />
  );
}
