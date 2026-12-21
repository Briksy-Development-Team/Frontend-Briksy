import { useEffect, useRef, useState } from "react";
import type { GallerySectionConfig } from "../../core/DetailTypes";
import "./GalleryWidget.css";

type BoardId = "all" | "photos" | "floorplans" | "videos" | "reels";
type MediaItem = { url: string; kind: Exclude<BoardId, "all"> };
type Props<T> = { config: GallerySectionConfig<T>; data: T; onTriggerAction?: (labelMatch: string) => void };

const toUrls = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map((v) => (typeof v === "string" ? v : (v as { url?: string })?.url)).filter((u): u is string => Boolean(u));
  }
  if (typeof value === "string") return [value];
  const url = (value as { url?: string } | null | undefined)?.url;
  return url ? [url] : [];
};

const CARD = { background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 };

export default function GalleryWidget<T>({ config, data, onTriggerAction }: Props<T>) {
  const record = (data ?? {}) as Record<string, unknown>;
  const raw = typeof config.imagesAccessor === "function" ? config.imagesAccessor(data) : (data[config.imagesAccessor as keyof T] as unknown);
  const rawUrls = toUrls(raw);
  const photos = config.mediaType === "video" ? toUrls(record.images) : (rawUrls.length ? rawUrls : toUrls(record.images));
  const floorPlans = toUrls(record.floorplan ?? record.floor_plans ?? record.floorplans);
  const videos = config.mediaType === "video" ? toUrls(raw) : toUrls(record.videos);
  const reels = toUrls(record.shorts ?? record.marketing_reels);

  const hasFloorPlan = "floorplan" in record || "floor_plans" in record || "floorplans" in record || floorPlans.length > 0;
  const hasReels = "shorts" in record || "marketing_reels" in record || reels.length > 0;

  const boards: Array<{ id: Exclude<BoardId, "all">; title: string; subtitle: string; filterLabel: string; icon: JSX.Element; items: string[] }> = [
    {
      id: "photos",
      title: "Photos",
      subtitle: "Cover & Interiors",
      filterLabel: "Photos",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>,
      items: photos,
    },
    ...(hasFloorPlan ? [{
      id: "floorplans" as const,
      title: "Floor Plans",
      subtitle: "Ground & Upper Levels",
      filterLabel: "Floor Plans",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 10h10M13 3v18M13 15h8" /></svg>,
      items: floorPlans,
    }] : []),
    {
      id: "videos",
      title: "Videos",
      subtitle: "Guided Walkthroughs",
      filterLabel: "Videos",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m16 10 6-3v10l-6-3" /></svg>,
      items: videos,
    },
    ...(hasReels ? [{
      id: "reels" as const,
      title: "Marketing Reels",
      subtitle: "9:16 Social Vertical",
      filterLabel: "Reels",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 3v6M15 3v6" /><polygon points="10 13 15 15.5 10 18 10 13" /></svg>,
      items: reels,
    }] : []),
  ];

  const allItems: MediaItem[] = boards.flatMap((b) => b.items.map((url) => ({ url, kind: b.id })));
  const totalCount = allItems.length;

  const [selectedBoard, setSelectedBoard] = useState<BoardId | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [durations, setDurations] = useState<Record<string, string>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);

  const fmtDuration = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const activeItems: MediaItem[] = selectedBoard === null || selectedBoard === "all"
    ? allItems
    : allItems.filter((item) => item.kind === selectedBoard);
  const activeBoardMeta = boards.find((b) => b.id === selectedBoard);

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

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  };

  const closeLightbox = () => {
    setLightboxIdx(null);
    dialogRef.current?.close();
  };

  const currentMedia = lightboxIdx !== null ? activeItems[lightboxIdx] : null;
  const actionButtons = onTriggerAction && (
    <div className="d-flex align-items-center gap-2 flex-wrap">
      <button type="button" onClick={() => onTriggerAction("Edit")} style={{ background: "#faf7f2", color: "#1f160d", border: "1px solid #e6ddd2", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
        ✎ Edit Gallery
      </button>
      <button type="button" onClick={() => onTriggerAction("Edit")} style={{ background: "#2e2214", color: "#fff", border: "none", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
        ↑ Upload Media
      </button>
    </div>
  );

  return (
    <div className="d-flex flex-column gap-4" style={{ color: "#1f160d" }}>
      <style>{`
        .briksy-pin-boards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,275px));gap:16px;align-items:start}
        @media(max-width:575.98px){.briksy-pin-boards-grid{grid-template-columns:1fr}}
        .briksy-pin-board{background:#fff;border:1px solid #e6ddd2;border-radius:16px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;transition:border-color .16s,box-shadow .16s,transform .16s}
        .briksy-pin-board:hover{border-color:#2e2214;box-shadow:0 8px 22px rgba(46,34,20,.08);transform:translateY(-2px)}
        .briksy-pin-masonry{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,310px));gap:16px;align-items:start}
        @media(max-width:575.98px){.briksy-pin-masonry{grid-template-columns:1fr}}
        .briksy-pin-card{position:relative;border-radius:14px;overflow:hidden;border:1px solid #e6ddd2;background:#fff;cursor:pointer}
        .briksy-pin-card:hover{border-color:#2e2214}
      `}</style>

      {selectedBoard === null ? (
        <>
          {/* Header Bar */}
          <div style={CARD} className="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="fw-semibold" style={{ fontSize: 14.5 }}>Media Collections</div>
              <div style={{ fontSize: 12, color: "#7a6b5d" }}>
                {boards.length} boards · {totalCount} {totalCount === 1 ? "item" : "items"} · Click any board to open its Pinterest gallery
              </div>
            </div>
            {actionButtons}
          </div>

          {/* Pinterest Boards Grid */}
          <div className="briksy-pin-boards-grid">
            {boards.map((b) => {
              const isPhotos = b.id === "photos";
              const isFloor = b.id === "floorplans";
              const isVideo = b.id === "videos" || b.id === "reels";
              const firstUrl = b.items[0];
              const secondUrl = b.items[1];
              const previewBg = firstUrl ?? photos[0];
              const previewH = b.id === "reels" ? 410 : isFloor ? 355 : isPhotos ? 315 : 185;
              const dur = firstUrl ? durations[firstUrl] : "";

              return (
                <div key={b.id} className="briksy-pin-board" onClick={() => setSelectedBoard(b.id)}>
                    <div style={{ position: "relative", height: previewH, background: isFloor ? "#fcfbf9" : "#efe9e0", overflow: "hidden" }}>
                      <span
                        style={{
                          position: "absolute",
                          top: 10,
                          left: 10,
                          zIndex: 2,
                          background: isFloor ? "#fff" : "rgba(31,22,13,0.78)",
                          color: isFloor ? "#4a3d31" : "#fff",
                          border: isFloor ? "1px solid #e6ddd2" : "none",
                          borderRadius: 999,
                          padding: "3px 9px",
                          fontSize: 10,
                          fontWeight: 600,
                          letterSpacing: "0.04em",
                        }}
                      >
                        {b.items.length} {b.items.length === 1 ? "PIN" : "PINS"}
                      </span>

                      {isPhotos ? (
                        firstUrl ? (
                          <div className="d-flex h-100" style={{ gap: 2 }}>
                            <div style={{ flex: 2, minWidth: 0, height: "100%" }}>
                              <img src={firstUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </div>
                            <div className="d-flex flex-column" style={{ flex: 1, gap: 2 }}>
                              <div style={{ flex: 1, background: "#f5f0e8", overflow: "hidden" }}>
                                {secondUrl && <img src={secondUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                              </div>
                              <div style={{ flex: 1, background: "#f8f4ee", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                <span className="fw-semibold" style={{ fontSize: 16, color: "#1f160d" }}>{b.items.length}</span>
                                <span style={{ fontSize: 9.5, fontWeight: 600, color: "#7a6b5d", letterSpacing: "0.05em" }}>PHOTOS</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-100 d-flex align-items-center justify-content-center" style={{ color: "#8c7d6e", fontSize: 12 }}>No photos yet</div>
                        )
                      ) : isFloor ? (
                        firstUrl ? (
                          <div className="h-100 p-3 d-flex align-items-center justify-content-center">
                            <img src={firstUrl} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                          </div>
                        ) : (
                          <div className="h-100 d-flex align-items-center justify-content-center" style={{ color: "#8c7d6e", fontSize: 12 }}>No floor plans yet</div>
                        )
                      ) : isVideo && firstUrl ? (
                        <>
                          <video
                            src={firstUrl}
                            preload="metadata"
                            muted
                            onLoadedMetadata={(e) => {
                              const formatted = fmtDuration(e.currentTarget.duration);
                              if (formatted) setDurations((p) => ({ ...p, [firstUrl]: formatted }));
                            }}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                          <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.18)" }}>
                            <span style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.92)", color: "#1f160d", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>▶</span>
                          </span>
                          {dur && (
                            <span style={{ position: "absolute", right: 10, bottom: 10, background: "rgba(20,14,8,0.82)", color: "#fff", borderRadius: 6, padding: "2px 7px", fontSize: 10.5, fontWeight: 600, fontFamily: "ui-monospace, monospace" }}>
                              {dur}
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="h-100 d-flex flex-column align-items-center justify-content-center" style={{ background: previewBg ? undefined : "#f5f0e8", color: "#8c7d6e", fontSize: 12 }}>
                          <span style={{ width: 38, height: 38, borderRadius: "50%", background: "#fff", border: "1px solid #e6ddd2", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 6 }}>▶</span>
                          <span>No {b.title.toLowerCase()} yet</span>
                        </div>
                      )}
                    </div>

                    <div className="d-flex align-items-center justify-content-between gap-2 p-4 mt-auto">
                      <div>
                        <div className="fw-semibold" style={{ fontSize: 13.5 }}>{b.title}</div>
                        <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{b.subtitle}</div>
                      </div>
                      <span style={{ width: 30, height: 30, borderRadius: "50%", border: "1px solid #e6ddd2", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#4a3d31", flexShrink: 0 }}>→</span>
                    </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* Opened Board Navigation & Filter Bar */}
          <div style={CARD} className="p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <button type="button" onClick={() => setSelectedBoard(null)} style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}>
                ← All Boards
              </button>
              <span className="fw-semibold px-2" style={{ fontSize: 13.5, borderRight: "1px solid #e6ddd2" }}>
                {selectedBoard === "all" ? "All Media" : activeBoardMeta?.title}
              </span>
              <button
                type="button"
                onClick={() => setSelectedBoard("all")}
                className="d-inline-flex align-items-center gap-2"
                style={{
                  background: selectedBoard === "all" ? "#2e2214" : "#fff",
                  color: selectedBoard === "all" ? "#fff" : "#4a3d31",
                  border: selectedBoard === "all" ? "1px solid #2e2214" : "1px solid #e6ddd2",
                  borderRadius: 999,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                <span>All ({totalCount})</span>
              </button>
              {boards.map((b) => {
                const active = selectedBoard === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBoard(b.id)}
                    className="d-inline-flex align-items-center gap-2"
                    style={{
                      background: active ? "#2e2214" : "#fff",
                      color: active ? "#fff" : "#4a3d31",
                      border: active ? "1px solid #2e2214" : "1px solid #e6ddd2",
                      borderRadius: 999,
                      padding: "5px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {b.icon}
                    <span>{b.filterLabel} ({b.items.length})</span>
                  </button>
                );
              })}
            </div>
            {actionButtons}
          </div>

          {/* Pinterest Masonry Grid (no resolution or caption footer) */}
          <div className="briksy-pin-masonry">
            {activeItems.map((item, idx) => {
              const isCover = item.kind === "photos" && item.url === photos[0];
              const isVideoItem = item.kind === "videos" || item.kind === "reels";
              return (
                <div key={`${item.kind}-${idx}-${item.url}`} className="briksy-pin-card" onClick={() => openLightbox(idx)}>
                  {isCover && (
                    <span style={{ position: "absolute", top: 10, left: 10, zIndex: 2, background: "rgba(31,22,13,0.8)", color: "#fff", fontSize: 10, fontWeight: 600, letterSpacing: "0.04em", padding: "3px 9px", borderRadius: 999 }}>
                      COVER
                    </span>
                  )}
                  {onTriggerAction && (
                    <button
                      type="button"
                      title="Edit media"
                      onClick={(e) => { e.stopPropagation(); onTriggerAction("Edit"); }}
                      style={{ position: "absolute", top: 10, right: 10, zIndex: 2, width: 30, height: 30, borderRadius: "50%", border: "1px solid #e6ddd2", background: "rgba(255,255,255,0.92)", color: "#1f160d", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    >
                      ✎
                    </button>
                  )}
                  {isVideoItem ? (
                    <div style={{ position: "relative" }}>
                      <video src={item.url} preload="metadata" muted style={{ width: "100%", display: "block", maxHeight: 380, objectFit: "cover" }} />
                      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.18)" }}>
                        <span style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.92)", color: "#1f160d", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>▶</span>
                      </span>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt=""
                      style={{
                        width: "100%",
                        display: "block",
                        objectFit: item.kind === "floorplans" ? "contain" : "cover",
                        background: item.kind === "floorplans" ? "#fcfbf9" : undefined,
                      }}
                    />
                  )}
                </div>
              );
            })}

            {onTriggerAction && (
              <div
                className="briksy-pin-card d-flex flex-column align-items-center justify-content-center text-center p-6"
                style={{ borderStyle: "dashed", borderColor: "#d6cbbd", background: "#faf7f2", minHeight: 200 }}
                onClick={() => onTriggerAction("Edit")}
              >
                <span style={{ width: 38, height: 38, borderRadius: 10, background: "#fff", border: "1px solid #e6ddd2", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 10, color: "#4a3d31" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
                </span>
                <div className="fw-semibold" style={{ fontSize: 13.5 }}>Add More Media</div>
                <div style={{ fontSize: 11.5, color: "#7a6b5d", margin: "4px 0 12px" }}>Drop photos, floor plans, videos or reels</div>
                <button type="button" style={{ background: "#2e2214", color: "#fff", border: "none", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  ↑ Upload Media
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Lightbox Modal */}
      <dialog ref={dialogRef} className="gm-dialog" aria-label="Media preview" onCancel={closeLightbox}>
        <div className="gm-modal">
          <div className="gm-top">
            <span className="gm-counter">
              {activeItems.length ? `${(lightboxIdx ?? 0) + 1} / ${activeItems.length}` : ""}
            </span>
            <button type="button" className="gm-close" aria-label="Close gallery" onClick={closeLightbox}>✕</button>
          </div>
          {currentMedia && (
            <div className="d-flex align-items-center justify-content-center gap-3 p-4" style={{ minHeight: 360 }}>
              {activeItems.length > 1 && (
                <button type="button" className="gm-close" aria-label="Previous" onClick={() => setLightboxIdx((i) => ((i ?? 0) - 1 + activeItems.length) % activeItems.length)}>‹</button>
              )}
              {currentMedia.kind === "videos" || currentMedia.kind === "reels" ? (
                <video src={currentMedia.url} controls autoPlay style={{ maxWidth: "100%", maxHeight: "75vh", borderRadius: 12 }} />
              ) : (
                <img src={currentMedia.url} alt="" style={{ maxWidth: "100%", maxHeight: "75vh", objectFit: "contain", borderRadius: 12 }} />
              )}
              {activeItems.length > 1 && (
                <button type="button" className="gm-close" aria-label="Next" onClick={() => setLightboxIdx((i) => ((i ?? 0) + 1) % activeItems.length)}>›</button>
              )}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
