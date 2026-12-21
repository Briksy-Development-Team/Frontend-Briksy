import React from "react";
import { useSelector } from "react-redux";
import type { TableSectionConfig } from "../../core/DetailTypes";
import { EntityList, type QueryParams } from "../../../shared_table/entity-list/EntityList";
import { useEntityTable } from "../../../shared_table/hooks/useEntityTable";

type Props<T> = {
  config: TableSectionConfig<T>;
  data: T;
};

export default function RelatedTable<T>({ config, data: entityData }: Props<T>) {
  const scope = config.scopeFilters?.(entityData);
  const summary = config.listingSummary?.(entityData);
  const withScope = (params: QueryParams) => scope
    ? { ...params, filters: { ...params.filters, ...scope } }
    : params;
  const { params, handleParamsChange } = useEntityTable(
    (params) => config.fetchFn(withScope(params), entityData),
    undefined,
    JSON.stringify([summary?.endpoint, scope]),
  );

  const rows = useSelector((state) => config.dataSelector(state, entityData)) || [];
  const total = useSelector((state) => config.totalSelector(state, entityData)) || 0;

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <span className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>{config.title}</span>
        <span style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 999, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: "#5c4e41" }}>
          {total} records
        </span>
      </div>
      <EntityList
        entityName={config.title.toLowerCase()}
        listingSummary={summary}
        data={rows}
        total={total}
        params={withScope(params)}
        onParamsChange={handleParamsChange}
        columns={config.columns}
        filtersConfig={config.filtersConfig}
        enableRowClick={config.enableRowClick}
        getRowLink={config.getRowLink}
        rowActions={config.rowActions}
        storageKey={`related_table_${config.id}`}
      />
    </div>
  );
}
