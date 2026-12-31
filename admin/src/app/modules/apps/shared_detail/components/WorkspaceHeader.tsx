import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { DetailConfig } from "../core/DetailTypes";
import { KTIcon } from "../../../../../_metronic/helpers";
import type { RowAction } from "../../shared_table/entity-list/table/EntityTable";
import { usePermissionAccess } from "../../../auth";
import { getDisplayId } from "../../../../services/utils/displayId";
import { getInitials, getTonePillClass } from "../core/detailHelpers";

type Props<T> = {
  config: DetailConfig<T>["header"];
  data: T;
  rowActions?: RowAction<T>[];
};

export default function WorkspaceHeader<T>({ config, data, rowActions }: Props<T>) {
  const { hasPermission } = usePermissionAccess();
  const navigate = useNavigate();
  const location = useLocation();
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!actionsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!actionsRef.current?.contains(e.target as Node | null)) setActionsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActionsOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [actionsOpen]);

  const backLabel = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const seg = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
    const target = !seg || seg === "detail" ? (parts[parts.length - 3] ?? "Back") : seg;
    return target.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  }, [location.pathname]);

  const visibleActions =
    rowActions?.filter(
      (a) => (!a.permission || hasPermission(a.permission)) && (!a.showIf || a.showIf(data)),
    ) ?? [];

  const resolve = (accessor: keyof T | ((d: T) => React.ReactNode)) =>
    typeof accessor === "function" ? accessor(data) : (data[accessor] as React.ReactNode);
  const resolveStr = (accessor: keyof T | ((d: T) => string)) =>
    typeof accessor === "function" ? accessor(data) : String(data[accessor] ?? "");

  const d = data as Parameters<typeof getDisplayId>[0] & { images?: Array<{ url?: string }>; floorplan?: { url?: string } };
  const title = resolve(config.titleAccessor);
  const subtitle = config.subtitleAccessor ? resolve(config.subtitleAccessor) : null;
  const avatarUrl = config.avatarAccessor ? resolveStr(config.avatarAccessor as keyof T | ((d: T) => string)) : null;
  const rawCover = config.coverAccessor
    ? (typeof config.coverAccessor === "function" ? config.coverAccessor(data) : String(data[config.coverAccessor] ?? ""))
    : (d?.images?.[0]?.url ?? avatarUrl ?? null);
  const coverUrl = rawCover && (/^(https?:|data:|blob:|\/)/i.test(rawCover) || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(rawCover)) ? rawCover : null;
  const monogram = getInitials(String(title ?? ""));

  const idText = config.idAccessor?.(data) ?? (() => {
    const computed = getDisplayId(d);
    return computed && computed !== "—" ? computed : null;
  })();

  const visibleMetrics = (config.metrics ?? []).filter((m) => !m.showIf || m.showIf(data));
  const priceBox = config.priceAccessor?.(data) ?? (visibleMetrics[0] ? {
    label: typeof visibleMetrics[0].label === "function" ? "" : String(visibleMetrics[0].label),
    value: String(resolve(visibleMetrics[0].valueAccessor) ?? ""),
  } : null);

  const primaryBadge = config.badges?.find((b) => !b.showIf || b.showIf(data));
  const primaryBadgeLabel = primaryBadge ? resolveStr(primaryBadge.label) : null;
  const primaryBadgeColor = primaryBadge ? (typeof primaryBadge.color === "function" ? primaryBadge.color(data) : primaryBadge.color) : undefined;
  const badgePillClass = getTonePillClass(primaryBadgeColor);

  const eyebrow = [config.eyebrowAccessor ? config.eyebrowAccessor(data).split("·")[0]?.trim() : backLabel.toUpperCase(), idText].filter(Boolean).join(" · ");
  const inlineActions = visibleActions.slice(0, 3);
  const overflowActions = visibleActions.slice(3);

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <button
          type="button"
          className="d-inline-flex align-items-center justify-content-center gap-2"
          style={{ background: "none", border: "none", padding: 0, fontSize: 14, fontWeight: 500, color: "#4a3d31", cursor: "pointer", lineHeight: 1.25 }}
          onClick={() => navigate(-1)}
        >
          <span
            className="d-inline-flex align-items-center justify-content-center"
            style={{ width: 17, height: 17, flexShrink: 0 }}
            aria-hidden="true"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </span>
          <span>Back to {backLabel}</span>
        </button>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-4" style={{ minWidth: 0 }}>
          {coverUrl ? (
            <img
              src={coverUrl}
              alt=""
              style={{ width: 88, height: 88, borderRadius: 14, objectFit: "cover", border: "1px solid #e6ddd2", flexShrink: 0, background: "#ffffff" }}
            />
          ) : (
            <span
              style={{
                width: 88,
                height: 88,
                borderRadius: 14,
                border: "1px solid #e6ddd2",
                background: "#ffffff",
                color: "#4a3d31",
                fontSize: 24,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {monogram}
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            {eyebrow && (
              <div className="mb-1" style={{ fontSize: 12.5, fontWeight: 500, letterSpacing: "0.05em", color: "#5c4e41", textTransform: "uppercase" }}>
                {eyebrow}
              </div>
            )}
            <h1 className="fw-semibold mb-2 text-truncate" style={{ fontSize: 26, color: "#1f160d", letterSpacing: "-0.3px", lineHeight: 1.2 }}>
              {title}
            </h1>
            <div className="d-flex flex-wrap align-items-center gap-3" style={{ fontSize: 14.5 }}>
              {primaryBadgeLabel && (
                <span className={`${badgePillClass} text-capitalize`}>
                  {primaryBadgeLabel}
                </span>
              )}
              {priceBox?.value && (
                <span className="fw-semibold" style={{ color: "#1f160d" }}>{priceBox.value}</span>
              )}
              {subtitle && (
                <span style={{ color: "#4a3d31" }}>{subtitle}</span>
              )}
            </div>
          </div>
        </div>

        {visibleActions.length > 0 && (
          <div className="d-flex flex-wrap align-items-center gap-2">
            {inlineActions.map((action, idx) => {
              const isPrimary = idx === 0 && !action.label.toLowerCase().includes("delete") && !action.label.toLowerCase().includes("reject");
              const isEdit = action.label.toLowerCase() === "edit";
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => action.onClick(data)}
                  className="d-inline-flex align-items-center gap-2"
                  style={{
                    background: isPrimary ? "#241a0f" : "#ffffff",
                    color: isPrimary ? "#ffffff" : action.className?.includes("danger") ? "#c0392b" : "#1f160d",
                    border: isPrimary ? "1px solid #241a0f" : "1px solid #dfd6ca",
                    borderRadius: 8,
                    height: 34,
                    padding: "0 13px",
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {isEdit && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  )}
                  <span>{action.label}</span>
                </button>
              );
            })}

            {overflowActions.length > 0 && (
              <div ref={actionsRef} style={{ position: "relative" }}>
                <button
                  type="button"
                  onClick={() => setActionsOpen((p) => !p)}
                  className="d-inline-flex align-items-center"
                  style={{
                    background: "#ffffff",
                    color: "#1f160d",
                    border: "1px solid #dfd6ca",
                    borderRadius: 8,
                    height: 34,
                    padding: "0 12px",
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  <span>More</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ms-1">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {actionsOpen && (
                  <div
                    className="shadow-sm"
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "calc(100% + 6px)",
                      minWidth: 190,
                      background: "#ffffff",
                      border: "1px solid #e6ddd2",
                      borderRadius: 10,
                      padding: 6,
                      zIndex: 1060,
                    }}
                  >
                    {overflowActions.map((action, idx) => {
                      const isDelete = action.label.toLowerCase().includes("delete") || action.label.toLowerCase().includes("reject");
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`dropdown-item d-flex align-items-center gap-2 rounded py-2 px-3 ${isDelete ? "text-danger" : ""}`}
                          style={{ fontSize: 12.5, fontWeight: 500 }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setActionsOpen(false);
                            action.onClick(data);
                          }}
                        >
                          {action.icon && <KTIcon iconName={action.icon} className={`fs-4 ${isDelete ? "text-danger" : ""}`} />}
                          <span>{action.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
