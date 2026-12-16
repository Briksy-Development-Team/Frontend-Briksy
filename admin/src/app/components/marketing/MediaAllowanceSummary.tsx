import type { MediaAllowance } from "../../modules/subscription/mediaEntitlements";

type Props = {
  allowance: MediaAllowance;
  imageCount?: number;
  videoCount?: number;
  reelCount?: number;
};

const formatAllowance = (included: boolean, configured: boolean, limit: number | null, used?: number) => {
  if (!included) return "Not included";
  if (!configured || limit === null) return used === undefined ? "Unlimited" : `${used} / Unlimited`;
  return used === undefined ? `Up to ${limit}` : `${used} / ${limit}`;
};

export default function MediaAllowanceSummary({ allowance, imageCount, videoCount, reelCount }: Props) {
  return (
    <div className="alert alert-light-info py-3 mb-4">
      <div className="fw-bold mb-1">{allowance.planName} media allowance</div>
      <div className="d-flex flex-wrap gap-3 text-muted fs-7">
        <span>Photos/images: {formatAllowance(allowance.imagesIncluded, allowance.imagesConfigured, allowance.images, imageCount)}</span>
        <span>Videos: {formatAllowance(allowance.videoIncluded, allowance.videosConfigured, allowance.videos, videoCount)}</span>
        <span>Marketing reels: {formatAllowance(allowance.reelsIncluded, allowance.reelsConfigured, allowance.reels, reelCount)}</span>
      </div>
      <div className="text-muted fs-8 mt-1">Uploads and public display follow these plan limits.</div>
    </div>
  );
}
