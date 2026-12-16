import { useMemo, useRef, useState } from "react";

export type MarketingReelItem = { id?: string; url: string; thumbnail_url?: string | null; sort_order?: number };

type Props = {
  existing?: MarketingReelItem[];
  selected: File[];
  limit: number | null;
  included: boolean;
  onChange: (files: File[], thumbnails?: Array<File | null>) => void;
  onDelete?: (id: string) => void | Promise<unknown>;
};

export default function MarketingReelsSection({ existing = [], selected, limit, included, onChange, onDelete }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [thumbnails, setThumbnails] = useState<Array<File | null>>([]);
  const [thumbnailPreviews, setThumbnailPreviews] = useState<string[]>([]);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const remaining = limit === null ? null : Math.max(0, limit - existing.length);
  const selectedSize = useMemo(() => selected.length, [selected]);

  const handleChange = (files: File[]) => {
    const videoExtensions = /\.(mp4|mov|avi|mkv|webm|m4v|ogv|3gp)$/i;
    const isVideo = (file: File) => file.type.startsWith("video/") || videoExtensions.test(file.name);
    const videos = files.filter(isVideo);
    const invalid = files.find((file) => !isVideo(file) || file.size > 1024 * 1024 * 1024);
    if (invalid) {
      setError(`${invalid.name} must be a supported video smaller than 1 GB.`);
      setThumbnails([]);
      setThumbnailPreviews([]);
      onChange([], []);
      return;
    }
    if (!included) {
      setError("Marketing shorts/reels are not included in your current plan.");
      setThumbnails([]);
      setThumbnailPreviews([]);
      onChange([], []);
      return;
    }
    if (remaining !== null && videos.length > remaining) {
      setError(`Your plan allows ${remaining} more marketing short${remaining === 1 ? "" : "s"}/reel${remaining === 1 ? "" : "s"}.`);
      setThumbnails([]);
      setThumbnailPreviews([]);
      onChange([], []);
      return;
    }
    setError(null);
    setThumbnails(Array.from({ length: videos.length }, () => null));
    setThumbnailPreviews(Array.from({ length: videos.length }, () => ""));
    onChange(videos, Array.from({ length: videos.length }, () => null));
  };

  const captureThumbnail = (index: number) => {
    const video = videoRefs.current[index];
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `${selected[index]?.name ?? `reel-${index + 1}`}.jpg`, { type: "image/jpeg" });
      const next = [...thumbnails];
      next[index] = file;
      setThumbnails(next);
      const nextPreviews = [...thumbnailPreviews];
      if (nextPreviews[index]) URL.revokeObjectURL(nextPreviews[index]);
      nextPreviews[index] = URL.createObjectURL(blob);
      setThumbnailPreviews(nextPreviews);
      onChange(selected, next);
    }, "image/jpeg", 0.88);
  };

  return (
    <div className="border rounded p-4 mt-6">
      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h4 className="fw-bold mb-1">Marketing Shorts/Reels</h4>
          <div className="text-muted fs-7">
            Uploaded: {existing.length}{limit === null ? " / Unlimited" : ` / ${limit}`} · Remaining: {remaining === null ? "Unlimited" : remaining}
          </div>
        </div>
      </div>
      {existing.length > 0 && (
        <div className="row g-3 mb-3">
          {existing.map((item) => (
            <div className="col-md-4" key={item.id ?? item.url}>
              <div className="position-relative border rounded p-2">
                <video src={item.url} controls preload="metadata" className="w-100 rounded" style={{ height: 130, objectFit: "cover" }} />
                {item.id && onDelete && <button type="button" className="btn btn-sm btn-light-danger position-absolute top-0 end-0 m-2" onClick={() => void onDelete(item.id as string)} aria-label="Remove marketing reel">×</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      {selected.length > 0 && (
        <div className="row g-3 mb-3">
          {selected.map((file, index) => (
            <div className="col-md-6" key={`${file.name}-${index}`}>
              <div className="border rounded p-2">
                <video
                  ref={(node) => { videoRefs.current[index] = node; }}
                  src={URL.createObjectURL(file)}
                  controls
                  preload="metadata"
                  className="w-100 rounded"
                  style={{ height: 180, objectFit: "cover" }}
                />
                <div className="d-flex align-items-center gap-2 mt-2">
                  <span className="text-muted fs-8">Move the video to the frame you want:</span>
                  <button type="button" className="btn btn-sm btn-light-primary" onClick={() => captureThumbnail(index)}>Use this frame</button>
                </div>
                {thumbnailPreviews[index] ? <img src={thumbnailPreviews[index]} alt="Selected reel thumbnail" className="w-100 rounded mt-2" style={{ height: 90, objectFit: "cover" }} /> : null}
              </div>
            </div>
          ))}
        </div>
      )}
      <input type="file" multiple accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm,video/x-m4v,video/ogg,video/3gpp,.m4v,.ogv,.3gp" className="form-control" disabled={!included || remaining === 0} onChange={(event) => handleChange(Array.from(event.target.files ?? []))} />
      <div className="form-text">{selectedSize} new video{selectedSize === 1 ? "" : "s"} selected.</div>
      {error && <div className="text-danger fs-7 mt-2">{error}</div>}
    </div>
  );
}
