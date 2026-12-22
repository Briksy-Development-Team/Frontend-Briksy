import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { DetailConfig } from "../core/DetailTypes";
import { KTIcon } from "../../../../../_metronic/helpers";
import type { RowAction } from "../../shared_table/entity-list/table/EntityTable";
import { usePermissionAccess } from "../../../auth";
import { getDisplayId } from "../../../../services/utils/displayId";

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
  const coverUrl = rawCover || null;

  const idText = config.idAccessor?.(data) ?? (() => {
    const computed = getDisplayId(d);
    return computed && computed !== "—" ? computed : null;
  })();

  const visibleMetrics = (config.metrics ?? []).filter((m) => !m.showIf || m.showIf(data));
  const priceBox = config.priceAccessor?.(data) ?? (visibleMetrics[0] ? {
    label: typeof visibleMetrics[0].label === "function" ? "" : String(visibleMetrics[0].label),
    value: resolve(visibleMetrics[0].valueAccessor),
  } : null);
  const extraMetrics = config.priceAccessor ? visibleMetrics : visibleMetrics.slice(1);
  const editAction = visibleActions.find((a) => a.label.toLowerCase() === "edit");

  return (
    <>
      <div>
        <button
          type="button"
          className="d-inline-flex align-items-center gap-2"
          style={{
            background: "#ffffff",
            border: "1px solid #e6ddd2",
            borderRadius: 8,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            color: "#4a3d31",
            cursor: "pointer",
          }}
          onClick={() => navigate(-1)}
        >
          <span>←</span>
          <span>Back to {backLabel}</span>
        </button>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: 16,
          overflow: "visible",
          background: "linear-gradient(135deg, #2e2214 0%, #1d150c 100%)",
          color: "#ffffff",
          minHeight: coverUrl ? 225 : 170,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 24px 22px",
        }}
      >
        {coverUrl && (
          <div style={{ position: "absolute", inset: 0, borderRadius: 16, overflow: "hidden", pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `url("${coverUrl}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                opacity: 0.52,
              }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(24,18,12,0.45) 0%, rgba(20,14,8,0.86) 100%)" }} />
          </div>
        )}

        {/* Top row: ID + Badges + Actions */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ position: "relative", zIndex: 2 }}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            {idText && (
              <span style={{ background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 999, padding: "4px 11px", fontSize: 11.5, fontWeight: 600 }}>
                {idText}
              </span>
            )}
            {config.badges?.map((b, idx) => {
              if (b.showIf && !b.showIf(data)) return null;
              const label = resolveStr(b.label);
              const color = typeof b.color === "function" ? b.color(data) : b.color;
              const bg = color === "success" ? "#1f7a4c" : color === "danger" ? "#c0392b" : color === "warning" ? "#b4690e" : "rgba(255,255,255,0.18)";
              return (
                <span key={idx} style={{ background: idx === 0 ? bg : "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 999, padding: "4px 11px", fontSize: 11.5, fontWeight: 600 }}>
                  {idx === 0 ? `• ${label}` : label}
                </span>
              );
            })}
          </div>

          {visibleActions.length > 0 && (
            <div className="d-flex align-items-center gap-2">
              {!priceBox && editAction && (
                <button
                  type="button"
                  onClick={() => editAction.onClick(data)}
                  className="d-inline-flex align-items-center gap-1"
                  style={{
                    background: "rgba(255,255,255,0.16)",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.22)",
                    borderRadius: 999,
                    padding: "6px 14px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <span>✎ Edit</span>
                </button>
              )}
              <div ref={actionsRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setActionsOpen((p) => !p)}
                className="d-inline-flex align-items-center gap-2"
                style={{
                  background: "#ffffff",
                  color: "#1f160d",
                  border: "none",
                  borderRadius: 999,
                  padding: "6px 14px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
                }}
              >
                <span>Actions</span>
                <span style={{ fontSize: 10 }}>{actionsOpen ? "▴" : "▾"}</span>
              </button>

              {actionsOpen && (
                <div
                  className="shadow-sm"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 6px)",
                    minWidth: 210,
                    background: "#ffffff",
                    border: "1px solid #e6ddd2",
                    borderRadius: 12,
                    padding: 6,
                    zIndex: 1060,
                  }}
                >
                  {visibleActions.map((action, idx) => {
                    const isDelete = action.label.toLowerCase().includes("delete") || action.label.toLowerCase().includes("reject");
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`dropdown-item d-flex align-items-center gap-2 rounded py-2 px-3 ${isDelete ? "text-danger" : ""}`}
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: isDelete ? "#c0392b" : "#1f160d",
                          background: "transparent",
                        }}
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
            </div>
          )}
        </div>

        {/* Bottom row: Title + Subline + Metric/Price Box */}
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-4 mt-8" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, letterSpacing: "0.08em", color: "rgba(255,255,255,0.72)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>
              {config.eyebrowAccessor ? config.eyebrowAccessor(data) : backLabel}
            </div>
            <h1 className="fw-semibold mb-1" style={{ fontSize: 24, color: "#ffffff", letterSpacing: "-0.3px" }}>
              {title}
            </h1>
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.78)" }}>
              {config.sublineAccessor ? config.sublineAccessor(data) : subtitle}
            </div>
          </div>

          {(priceBox || extraMetrics.length > 0) && (
            <div className="d-flex flex-wrap align-items-center gap-3">
              {extraMetrics.map((m, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 12,
                    padding: "9px 14px",
                    textAlign: "right",
                  }}
                >
                  <div style={{ fontSize: 10, letterSpacing: "0.06em", color: "rgba(255,255,255,0.7)", fontWeight: 600, textTransform: "uppercase" }}>
                    {typeof m.label === "function" ? m.label(data) : m.label}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: "#ffffff", marginTop: 2 }}>{resolve(m.valueAccessor)}</div>
                </div>
              ))}

              {priceBox && (
                <div
                  onClick={() => editAction?.onClick(data)}
                  style={{
                    background: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    backdropFilter: "blur(8px)",
                    borderRadius: 12,
                    padding: "10px 16px",
                    textAlign: "right",
                    cursor: editAction ? "pointer" : "default",
                  }}
                >
                  {priceBox.label && (
                    <div style={{ fontSize: 10, letterSpacing: "0.08em", color: "rgba(255,255,255,0.72)", fontWeight: 600, textTransform: "uppercase" }}>
                      {priceBox.label}
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-end gap-2 mt-1">
                    <span style={{ fontSize: 22, fontWeight: 600, color: "#ffffff", lineHeight: 1.1 }}>{priceBox.value}</span>
                    {editAction && <span style={{ fontSize: 12, opacity: 0.8 }}>✎</span>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
