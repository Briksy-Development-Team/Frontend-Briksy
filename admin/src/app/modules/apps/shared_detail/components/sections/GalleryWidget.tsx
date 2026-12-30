import { useEffect, useRef, useState } from "react";
import type { GallerySectionConfig } from "../../core/DetailTypes";
import { getStatusPillClass } from "../../core/detailHelpers";
import "./GalleryWidget.css";

type BoardId = "all" | "photos" | "floorplans" | "videos" | "reels";
type MediaKind = Exclude<BoardId, "all">;
type MediaItem = { url: string; kind: MediaKind; title?: string };
type Props<T> = { config: GallerySectionConfig<T>; data: T; onTriggerAction?: (labelMatch: string) => void };

const toItems = (value: unknown, kind: MediaKind): MediaItem[] => {
  const mapEntry = (v: unknown): MediaItem | null => {
    if (typeof v === "string" && v) return { url: v, kind };
    if (v && typeof v === "object") {
      const obj = v as { url?: string; title?: string; name?: string; caption?: string };
      if (obj.url) return { url: obj.url, kind, title: obj.title || obj.name || obj.caption };
    }
    return null;
  };
  if (Array.isArray(value)) return value.map(mapEntry).filter((x): x is MediaItem => Boolean(x));
  const single = mapEntry(value);
  return single ? [single] : [];
};

const KIND_BADGE: Record<MediaKind, string> = {
  photos: "Photo",
  floorplans: "Plan",
  videos: "Video",
  reels: "Reel",
};

const KIND_SUBTITLE: Record<MediaKind, string> = {
  photos: "Property Photo",
  floorplans: "Architectural Plan",
  videos: "Guided Tour",
  reels: "9:16 Vertical · Social Reel",
};

const fmtDuration = (sec: number) => {
  if (!Number.isFinite(sec) || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function GalleryWidget<T>({ config, data, onTriggerAction }: Props<T>) {
  const record = (data ?? {}) as Record<string, unknown>;
  const raw = typeof config.imagesAccessor === "function" ? config.imagesAccessor(data) : (data[config.imagesAccessor as keyof T] as unknown);
  const rawPhotos = toItems(raw, "photos");
  const photos = config.mediaType === "video" ? toItems(record.images, "photos") : (rawPhotos.length ? rawPhotos : toItems(record.images, "photos"));
  const floorPlans = toItems(record.floorplan ?? record.floor_plans ?? record.floorplans, "floorplans");
  const videos = config.mediaType === "video" ? toItems(raw, "videos") : toItems(record.videos, "videos");
  const reels = toItems(record.shorts ?? record.marketing_reels, "reels");

  const hasFloorPlan = "floorplan" in record || "floor_plans" in record || "floorplans" in record || floorPlans.length > 0;
  const hasReels = "shorts" in record || "marketing_reels" in record || reels.length > 0;

  const tabs: Array<{ id: BoardId; label: string; count: number }> = [
    { id: "all", label: "All", count: photos.length + floorPlans.length + videos.length + reels.length },
    { id: "photos", label: "Photos", count: photos.length },
    ...(hasFloorPlan ? [{ id: "floorplans" as const, label: "Floor Plans", count: floorPlans.length }] : []),
    { id: "videos", label: "Videos", count: videos.length },
    ...(hasReels ? [{ id: "reels" as const, label: "Reels", count: reels.length }] : []),
  ];

  const allItems: MediaItem[] = [...photos, ...floorPlans, ...videos, ...reels];
  const totalCount = allItems.length;

  const [activeTab, setActiveTab] = useState<BoardId>("all");
  const [popupTab, setPopupTab] = useState<MediaKind>("photos");
  const [lightboxIdx, setLightboxIdx] = useState<number>(0);
  const [durations, setDurations] = useState<Record<string, string>>({});
  const [resolutions, setResolutions] = useState<Record<string, string>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 });
  const programScrollRef = useRef<number | null>(null);

  const visibleItems = activeTab === "all" ? allItems : allItems.filter((item) => item.kind === activeTab);
  const coverItem = photos[0] ?? allItems[0] ?? null;
  const coverIsVideo = coverItem?.kind === "videos" || coverItem?.kind === "reels";
  const statusText = typeof record.status === "string" && record.status.trim() ? record.status : "Approved";

  const popupCategories: Array<{ id: MediaKind; label: string; items: MediaItem[]; icon: JSX.Element }> = [
    {
      id: "photos",
      label: "Photos",
      items: photos,
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>,
    },
    {
      id: "videos",
      label: "Videos",
      items: videos,
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m16 10 6-3v10l-6-3" /></svg>,
    },
    {
      id: "reels",
      label: "Reels",
      items: reels,
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 3v6M15 3v6" /><polygon points="10 13 15 15.5 10 18 10 13" /></svg>,
    },
    {
      id: "floorplans",
      label: "Floor Plans",
      items: floorPlans,
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 10h10M13 3v18M13 15h8" /></svg>,
    },
  ];

  const popupItems = popupCategories.find((c) => c.id === popupTab)?.items ?? [];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const onClick = (e: MouseEvent) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
    dialog.addEventListener("click", onClick);
    return () => dialog.removeEventListener("click", onClick);
  }, []);

  const scrollToSlide = (idx: number, instant = false) => {
    setLightboxIdx(idx);
    const track = trackRef.current;
    const slide = track?.children[idx] as HTMLElement | undefined;
    if (track && slide) {
      if (programScrollRef.current) window.clearTimeout(programScrollRef.current);
      if (!instant) {
        programScrollRef.current = window.setTimeout(() => {
          programScrollRef.current = null;
        }, 380);
      } else {
        programScrollRef.current = null;
      }
      track.scrollTo({ left: slide.offsetLeft, behavior: instant ? "auto" : "smooth" });
    }
  };

  const openLightbox = (idx: number) => {
    const clicked = visibleItems[idx];
    if (!clicked) return;
    const catItems = popupCategories.find((c) => c.id === clicked.kind)?.items ?? [];
    const catIdx = Math.max(0, catItems.findIndex((i) => i.url === clicked.url));
    setPopupTab(clicked.kind);
    setLightboxIdx(catIdx);
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
    requestAnimationFrame(() => scrollToSlide(catIdx, true));
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
  };

  const activeLabel = activeTab === "all" ? "All Media Assets" : (tabs.find((t) => t.id === activeTab)?.label ?? "Media Assets");

  return (
    <div className="d-flex flex-column gap-4" style={{ color: "#1f160d" }}>
      {/* Top Filter & Actions Bar */}
      <div
        className="d-flex flex-wrap justify-content-between align-items-center gap-3"
        style={{
          background: "#ffffff",
          border: "1px solid #e6ddd2",
          borderRadius: 14,
          padding: "10px 14px",
        }}
      >
        <div className="d-flex align-items-center flex-wrap gap-2">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="fw-medium"
                style={{
                  background: active ? "#2e2214" : "#ffffff",
                  color: active ? "#ffffff" : "#4a3d31",
                  border: active ? "1px solid #2e2214" : "1px solid #e6ddd2",
                  borderRadius: 999,
                  padding: "6px 14px",
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 500,
                  cursor: "pointer",
                }}
              >
                {t.label} ({t.count})
              </button>
            );
          })}
        </div>

        {onTriggerAction && (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onTriggerAction("Edit")}
              className="d-inline-flex align-items-center gap-2"
              style={{
                background: "#ffffff",
                color: "#1f160d",
                border: "1px solid #dfd6ca",
                borderRadius: 8,
                padding: "7px 12px",
                fontSize: 12.5,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /></svg>
              Reorder
            </button>
            <button
              type="button"
              onClick={() => onTriggerAction("Edit")}
              className="d-inline-flex align-items-center gap-2 border-0"
              style={{
                background: "#2e2214",
                color: "#ffffff",
                borderRadius: 8,
                padding: "7px 14px",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </span>
              <span>Upload media</span>
            </button>
          </div>
        )}
      </div>

      {/* Primary Cover + Media Summary */}
      <div className="row g-4 align-items-stretch">
        <div className="col-lg-8">
          <div
            className="h-100 d-flex flex-column overflow-hidden"
            style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }}
          >
            <div
              className="position-relative"
              style={{
                height: 320,
                background: "#faf7f2",
                cursor: coverItem ? "pointer" : "default",
              }}
              onClick={() => {
                if (!coverItem) return;
                const idx = visibleItems.findIndex((i) => i.url === coverItem.url);
                if (idx >= 0) openLightbox(idx);
                else {
                  setActiveTab("all");
                  openLightbox(0);
                }
              }}
            >
              {coverItem ? (
                coverIsVideo ? (
                  <video src={coverItem.url} preload="metadata" muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <img
                    src={coverItem.url}
                    alt={coverItem.title || "Primary cover"}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth && img.naturalHeight) {
                        setResolutions((p) => ({ ...p, [coverItem.url]: `${img.naturalWidth} × ${img.naturalHeight}` }));
                      }
                    }}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                )
              ) : (
                <div className="w-100 h-100 d-flex flex-column align-items-center justify-content-center" style={{ color: "#7a6b5d" }}>
                  <div className="fw-semibold" style={{ fontSize: 13.5 }}>No cover media uploaded</div>
                  <div style={{ fontSize: 12 }}>Upload a photo to feature it as the primary cover</div>
                </div>
              )}

              <div className="position-absolute d-flex align-items-center gap-2" style={{ top: 14, left: 14 }}>
                <span
                  className="fw-semibold text-uppercase"
                  style={{
                    background: "rgba(31, 22, 13, 0.84)",
                    color: "#ffffff",
                    borderRadius: 6,
                    padding: "4px 10px",
                    fontSize: 10.5,
                    letterSpacing: "0.04em",
                  }}
                >
                  Primary Cover
                </span>
                {coverItem && resolutions[coverItem.url] && (
                  <span
                    className="fw-semibold"
                    style={{
                      background: "rgba(255,255,255,0.92)",
                      color: "#1f160d",
                      borderRadius: 6,
                      padding: "4px 9px",
                      fontSize: 11,
                    }}
                  >
                    {resolutions[coverItem.url]}
                  </span>
                )}
              </div>

              {onTriggerAction && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerAction("Edit");
                  }}
                  className="position-absolute d-inline-flex align-items-center gap-2"
                  style={{
                    bottom: 14,
                    right: 14,
                    background: "#ffffff",
                    color: "#1f160d",
                    border: "1px solid #e6ddd2",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m17 3 4 4-4 4" />
                    <path d="M3 7h18" />
                    <path d="m7 21-4-4 4-4" />
                    <path d="M21 17H3" />
                  </svg>
                  <span>Change cover</span>
                </button>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3" style={{ padding: "14px 18px" }}>
              <div>
                <div className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>
                  {coverItem?.title || (typeof record.title === "string" && record.title) || (typeof record.name === "string" && record.name) || "Primary Cover"}
                </div>
                <div style={{ fontSize: 12, color: "#7a6b5d" }}>
                  Displayed first across search results, map previews, and social shares
                </div>
              </div>
              <span className={`${getStatusPillClass(statusText)} text-capitalize`}>
                ✓ {statusText}
              </span>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div
            className="h-100 d-flex flex-column justify-content-between"
            style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16, padding: "18px 20px" }}
          >
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-semibold" style={{ fontSize: 14.5, color: "#1f160d" }}>Media Summary</span>
                <span style={{ fontSize: 12, color: "#7a6b5d" }}>{totalCount} {totalCount === 1 ? "asset" : "assets"}</span>
              </div>

              <div>
                <div className="briksy-d-kv">
                  <span style={{ color: "#635547" }}>Property Photos</span>
                  <span className="fw-semibold">{photos.length}</span>
                </div>
                {hasFloorPlan && (
                  <div className="briksy-d-kv">
                    <span style={{ color: "#635547" }}>Floor Plans</span>
                    <span className="fw-semibold">{floorPlans.length}</span>
                  </div>
                )}
                <div className="briksy-d-kv">
                  <span style={{ color: "#635547" }}>Videos</span>
                  <span className="fw-semibold">{videos.length}</span>
                </div>
                {hasReels && (
                  <div className="briksy-d-kv">
                    <span style={{ color: "#635547" }}>Reels</span>
                    <span className="fw-semibold">{reels.length}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onTriggerAction?.("Edit")}
              className="w-100 text-center mt-4"
              style={{
                background: "#faf7f2",
                border: "1.5px dashed #d6cbbd",
                borderRadius: 12,
                padding: "18px 14px",
                cursor: onTriggerAction ? "pointer" : "default",
              }}
            >
              <div className="mb-2" style={{ color: "#4a3d31" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" />
                  <path d="M12 12v9" />
                  <path d="m16 16-4-4-4 4" />
                </svg>
              </div>
              <div className="fw-semibold" style={{ fontSize: 12.5, color: "#1f160d" }}>
                Add photos, plans, or videos
              </div>
              <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 2 }}>
                JPG, PNG, PDF, MP4 up to 50MB
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* All Media Assets Grid */}
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>{activeLabel}</span>
          <span style={{ fontSize: 12, color: "#7a6b5d" }}>Sorted by display order</span>
        </div>

        {visibleItems.length === 0 ? (
          <div className="briksy-d-card py-10 text-center" style={{ color: "#7a6b5d", fontSize: 13 }}>
            No media items in this category yet.
          </div>
        ) : (
          <div className="row g-4">
            {visibleItems.map((item, idx) => {
              const isCover = coverItem?.url === item.url && item.kind === coverItem.kind;
              const isVideoItem = item.kind === "videos" || item.kind === "reels";
              const res = resolutions[item.url];
              const dur = durations[item.url];
              const title = item.title || `${KIND_BADGE[item.kind]} ${idx + 1}`;
              const subtitle = res ? `${res} · ${KIND_SUBTITLE[item.kind]}` : KIND_SUBTITLE[item.kind];

              return (
                <div key={`${item.kind}-${idx}-${item.url}`} className="col-lg-4 col-md-6 col-12">
                  <div
                    className="h-100 d-flex flex-column overflow-hidden"
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e6ddd2",
                      borderRadius: 14,
                      cursor: "pointer",
                    }}
                    onClick={() => openLightbox(idx)}
                  >
                    <div
                      className="position-relative"
                      style={{
                        height: 205,
                        background: item.kind === "floorplans" ? "#faf7f2" : "#f3eee6",
                      }}
                    >
                      {isCover && (
                        <span
                          className="position-absolute fw-semibold text-uppercase"
                          style={{
                            top: 10,
                            left: 10,
                            zIndex: 2,
                            background: "rgba(31, 22, 13, 0.84)",
                            color: "#ffffff",
                            fontSize: 10,
                            letterSpacing: "0.04em",
                            padding: "3px 9px",
                            borderRadius: 6,
                          }}
                        >
                          Cover
                        </span>
                      )}

                      {isVideoItem ? (
                        <>
                          <video
                            src={item.url}
                            preload="metadata"
                            muted
                            onLoadedMetadata={(e) => {
                              const d = fmtDuration(e.currentTarget.duration);
                              if (d) setDurations((p) => ({ ...p, [item.url]: d }));
                            }}
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                          />
                          <span
                            className="position-absolute top-50 start-50 translate-middle d-inline-flex align-items-center justify-content-center rounded-circle"
                            style={{ width: 44, height: 44, background: "rgba(255,255,255,0.94)", color: "#1f160d", boxShadow: "0 4px 14px rgba(0,0,0,0.18)" }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                              <polygon points="7 4 20 12 7 20 7 4" />
                            </svg>
                          </span>
                          {dur && (
                            <span
                              className="position-absolute fw-semibold"
                              style={{
                                bottom: 10,
                                right: 10,
                                background: "rgba(31, 22, 13, 0.84)",
                                color: "#ffffff",
                                fontSize: 11,
                                padding: "2px 7px",
                                borderRadius: 6,
                              }}
                            >
                              {dur}
                            </span>
                          )}
                        </>
                      ) : (
                        <img
                          src={item.url}
                          alt={title}
                          onLoad={(e) => {
                            const img = e.currentTarget;
                            if (img.naturalWidth && img.naturalHeight) {
                              setResolutions((p) => ({ ...p, [item.url]: `${img.naturalWidth}×${img.naturalHeight}` }));
                            }
                          }}
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "block",
                            objectFit: item.kind === "floorplans" ? "contain" : "cover",
                          }}
                        />
                      )}
                    </div>

                    <div className="d-flex justify-content-between align-items-center gap-2" style={{ padding: "12px 14px" }}>
                      <div style={{ minWidth: 0 }}>
                        <div className="fw-semibold text-truncate" style={{ fontSize: 13.5, color: "#1f160d" }}>
                          {title}
                        </div>
                        <div className="text-truncate" style={{ fontSize: 11.5, color: "#7a6b5d" }}>
                          {subtitle}
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-1 flex-shrink-0">
                        <span
                          className="fw-medium"
                          style={{
                            background: "#faf7f2",
                            border: "1px solid #e6ddd2",
                            borderRadius: 6,
                            padding: "2px 8px",
                            fontSize: 11,
                            color: "#4a3d31",
                          }}
                        >
                          {KIND_BADGE[item.kind]}
                        </span>
                        {onTriggerAction && (
                          <button
                            type="button"
                            title="Edit media"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerAction("Edit");
                            }}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              border: "1px solid #e6ddd2",
                              background: "#ffffff",
                              color: "#4a3d31",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                              <circle cx="5" cy="12" r="1.8" />
                              <circle cx="12" cy="12" r="1.8" />
                              <circle cx="19" cy="12" r="1.8" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal (4-tab header + scroll-snap peek carousel + thumbnail strip) */}
      <dialog ref={dialogRef} className="gm-dialog" aria-label="Media preview" onCancel={closeLightbox}>
        <div className="gm-modal">
          <div className="d-flex align-items-center justify-content-between gap-3 mb-4 flex-wrap">
            <button
              type="button"
              aria-label="Close gallery"
              onClick={closeLightbox}
              className="d-inline-flex align-items-center justify-content-center rounded-circle"
              style={{
                width: 34,
                height: 34,
                background: "#ffffff",
                border: "1px solid #dfd6ca",
                color: "#1f160d",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>

            <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
              {popupCategories.map((cat) => {
                const active = popupTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setPopupTab(cat.id);
                      requestAnimationFrame(() => scrollToSlide(0, true));
                    }}
                    className="d-inline-flex align-items-center gap-2 border-0"
                    style={{
                      background: active ? "#2e2214" : "transparent",
                      color: active ? "#ffffff" : "#4a3d31",
                      borderRadius: 999,
                      padding: "6px 14px",
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 500,
                      cursor: "pointer",
                      transition: "background 0.2s ease, color 0.2s ease",
                    }}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                    <span
                      style={{
                        background: active ? "rgba(255,255,255,0.2)" : "#efeae2",
                        color: active ? "#ffffff" : "#6b5a48",
                        borderRadius: 999,
                        padding: "1px 7px",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {cat.items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <span style={{ width: 32 }} />
          </div>

          {popupItems.length === 0 ? (
            <div className="flex-grow-1 d-flex align-items-center justify-content-center" style={{ color: "#7a6b5d", fontSize: 13.5 }}>
              No items in this category yet.
            </div>
          ) : (
            <>
              <div
                ref={trackRef}
                className="gm-track"
                onPointerDown={(e) => {
                  if (e.pointerType !== "mouse" || e.button !== 0) return;
                  const el = trackRef.current;
                  if (!el) return;
                  dragRef.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft };
                  el.classList.add("is-dragging");
                  el.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.active || !trackRef.current) return;
                  trackRef.current.scrollLeft = dragRef.current.startScroll - (e.clientX - dragRef.current.startX);
                }}
                onPointerUp={(e) => {
                  if (!dragRef.current.active || !trackRef.current) return;
                  dragRef.current.active = false;
                  const el = trackRef.current;
                  el.classList.remove("is-dragging");
                  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
                  const slideW = (el.children[0] as HTMLElement | undefined)?.offsetWidth || el.clientWidth;
                  if (slideW > 0) {
                    const nearest = Math.max(0, Math.min(popupItems.length - 1, Math.round(el.scrollLeft / (slideW + 14))));
                    scrollToSlide(nearest);
                  }
                }}
                onPointerCancel={() => {
                  dragRef.current.active = false;
                  trackRef.current?.classList.remove("is-dragging");
                }}
                onScroll={(e) => {
                  if (dragRef.current.active || programScrollRef.current !== null) return;
                  const el = e.currentTarget;
                  const slideW = (el.children[0] as HTMLElement | undefined)?.offsetWidth || el.clientWidth;
                  if (slideW > 0) {
                    const nextIdx = Math.round(el.scrollLeft / (slideW + 14));
                    if (nextIdx >= 0 && nextIdx < popupItems.length && nextIdx !== lightboxIdx) {
                      setLightboxIdx(nextIdx);
                    }
                  }
                }}
              >
                {popupItems.map((item, idx) => {
                  const isVid = item.kind === "videos" || item.kind === "reels";
                  return (
                    <div
                      key={`${item.kind}-${idx}-${item.url}`}
                      style={{
                        flex: popupItems.length > 1 ? "0 0 86%" : "0 0 100%",
                        scrollSnapAlign: "start",
                        borderRadius: 16,
                        overflow: "hidden",
                        background: item.kind === "floorplans" ? "#faf7f2" : "#eae3d8",
                        height: "100%",
                      }}
                    >
                      {isVid ? (
                        <video src={item.url} controls style={{ width: "100%", height: "100%", objectFit: "contain", background: "#14100c" }} />
                      ) : (
                        <img
                          src={item.url}
                          alt={item.title || ""}
                          draggable={false}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: item.kind === "floorplans" ? "contain" : "cover",
                            display: "block",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="d-flex align-items-center gap-2 pt-3 px-1" style={{ overflowX: "auto" }}>
                {popupItems.map((item, idx) => {
                  const active = idx === lightboxIdx;
                  const isVid = item.kind === "videos" || item.kind === "reels";
                  return (
                    <button
                      key={`thumb-${idx}-${item.url}`}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      className="p-0 flex-shrink-0 overflow-hidden border-0"
                      style={{
                        width: 84,
                        height: 58,
                        borderRadius: 10,
                        boxShadow: active ? "0 0 0 2px #2e2214" : "0 0 0 1px #e6ddd2",
                        opacity: active ? 1 : 0.72,
                        transition: "box-shadow 0.2s ease, opacity 0.2s ease",
                        background: "#faf7f2",
                        cursor: "pointer",
                      }}
                    >
                      {isVid ? (
                        <video src={item.url} preload="metadata" muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      ) : (
                        <img src={item.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
