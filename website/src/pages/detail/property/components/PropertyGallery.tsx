import { List, Play, ImageIcon, Video, LayoutTemplate } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PhotoTourModal, type Media } from '../../../../components/custom/PhotoTourModal';
import GallerySkeleton from '../../../../components/skeletons/GallerySkeleton';
import { SafeImage } from '../../../../components/custom/SafeImage';
import { resolveMediaUrl } from '../../../../utils/mediaUrl';

type ImageInput = string | { src?: string; type?: 'image' | 'video'; videoSrc?: string };

const COLORS = ['var(--color-gallery-sage)', 'var(--color-gallery-moss)', 'var(--color-gallery-stone)', 'var(--color-gallery-mint)', 'var(--color-gallery-sand)'];

const Thumb = ({ m, size = 48 }: { m: Media; size?: number }) => (
  <>
    <SafeImage src={m.src} alt="Property media" className="w-full h-full object-cover" />
    {m.videoUrl && (
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="flex items-center justify-center rounded-full bg-white/90 shadow-sm" style={{ width: size, height: size }}>
          <Play size={size / 2.4} className="text-primary-brown ml-0.5" fill="currentColor" />
        </span>
      </span>
    )}
  </>
);

export const PropertyGallery = ({
  images = [],
  floorplan,
  isLoading = false,
  onAnalyticsEvent,
}: {
  images?: ImageInput[];
  floorplan?: string | null;
  isLoading?: boolean;
  onAnalyticsEvent?: (event: 'property_gallery_open' | 'property_video_play' | 'property_floorplan_view') => void;
}) => {
  const [tour, setTour] = useState<boolean>(false);
  const [initialTab, setInitialTab] = useState<'photos' | 'videos' | 'floorplans'>('photos');

  // Separate photos and videos for the tabbed modal
  const { photos, videos, heroMedia } = useMemo(() => {
    const all = images
      .map((i) =>
        typeof i === 'string'
          ? { src: resolveMediaUrl(i) }
          : { src: resolveMediaUrl(i.src), videoUrl: i.type === 'video' ? resolveMediaUrl(i.videoSrc ?? i.src) : undefined }
      )
      .filter((m): m is { src: string; videoUrl?: string } => !!m.src);

    const photos = all.filter((m) => !m.videoUrl);
    const videos = all.filter((m) => !!m.videoUrl);

    // Hero strip: first photo + up to 4 tiles (mix photos then video)
    const heroMedia: Media[] = [...photos];
    if (videos[0]) heroMedia.splice(Math.min(3, heroMedia.length), 0, videos[0]);

    return { photos, videos, heroMedia };
  }, [images]);

  if (isLoading) {
    return <GallerySkeleton />;
  }

  const hasVideos = videos.length > 0;
  const hasFloorplan = Boolean(floorplan);

  const openTour = (tab: 'photos' | 'videos' | 'floorplans') => {
    setInitialTab(tab);
    onAnalyticsEvent?.(
      tab === 'videos' ? 'property_video_play' : tab === 'floorplans' ? 'property_floorplan_view' : 'property_gallery_open',
    );
    setTour(true);
  };

  const tiles = [1, 2, 3, 4].map((i) => heroMedia[i]);

  return (
    <>
      <div className="flex gap-2 h-[300px] md:h-[300px] xl:h-[480px] -mx-4 sm:-mx-8 md:mx-0 md:rounded-2xl overflow-hidden md:overflow-visible">
        {/* Hero: the only box on mobile */}
        <div className="relative flex-1 min-w-0 h-full md:rounded-xl overflow-hidden" style={{ backgroundColor: COLORS[0] }}>
          <button type="button" aria-label="Open property media" className="relative block w-full h-full cursor-pointer" onClick={() => heroMedia[0] && openTour('photos')}>
            {heroMedia[0] ? <Thumb m={heroMedia[0]} size={64} /> : <SafeImage size="large" alt="Property media" className="w-full h-full object-cover" />}
          </button>

          {/* Bottom media pills: centered on mobile, bottom-left on md+ */}
          <div className="absolute bottom-4 inset-x-4 md:inset-x-auto md:left-4 z-10 flex flex-wrap items-center justify-center md:justify-start gap-2">
            {photos.length > 0 && (
              <button
                type="button"
                onClick={() => openTour('photos')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 sm:px-4 py-2 text-[12.5px] sm:text-[14px] font-medium text-primary-brown shadow-md hover:bg-white-50 transition cursor-pointer"
              >
                <ImageIcon size={15} />
                <span>{photos.length} photos</span>
              </button>
            )}
            {hasVideos && (
              <button
                type="button"
                onClick={() => openTour('videos')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white md:bg-black/55 md:backdrop-blur-md px-3.5 sm:px-4 py-2 text-[12.5px] sm:text-[14px] font-medium text-primary-brown md:text-white shadow-md hover:bg-white-50 md:hover:bg-black/70 transition cursor-pointer"
              >
                <Video size={15} />
                <span>Video</span>
              </button>
            )}
            {hasFloorplan && (
              <button
                type="button"
                onClick={() => openTour('floorplans')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white md:bg-black/55 md:backdrop-blur-md px-3.5 sm:px-4 py-2 text-[12.5px] sm:text-[14px] font-medium text-primary-brown md:text-white shadow-md hover:bg-white-50 md:hover:bg-black/70 transition cursor-pointer"
              >
                <LayoutTemplate size={15} />
                <span>Floor plan</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop only: 4 tiles */}
        <div className="hidden md:grid grid-cols-2 gap-2 content-start w-[300px] lg:w-[500px] xl:w-[488px]">
          {tiles.map((tile, i) => {
            const isLast = i === 3;
            const isVid = tile && !!tile.videoUrl;
            return (
              <button
                type="button"
                key={i}
                aria-label={`Open property media ${i + 1}`}
                className="relative w-[150px] lg:w-[250px] xl:w-[240px] h-[145px] xl:h-[236px] rounded-xl overflow-hidden"
                style={{ backgroundColor: COLORS[i + 1] }}
                onClick={() => openTour(isVid ? 'videos' : 'photos')}
              >
                {tile ? <Thumb m={tile} /> : <SafeImage size="large" alt="Property media" className="w-full h-full object-cover" />}
                {isVid && (
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-white/80 shadow">
                      <Play size={16} className="text-primary-brown ml-0.5" fill="currentColor" />
                    </span>
                  </span>
                )}
                {isLast && (
                  <span className="absolute bottom-4 right-4 bg-white shadow-sm rounded-lg px-3.5 py-2.5 text-[0.875rem] font-medium text-primary-brown flex items-center gap-1.5">
                    <List size={20} />
                    {photos.length > 0 && <span className="font-bold">{photos.length}</span>}
                    <span>All photos</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <PhotoTourModal
        isOpen={tour}
        photos={photos}
        videos={videos}
        floorplan={floorplan}
        initialTab={initialTab}
        onClose={() => setTour(false)}
      />
    </>
  );
};
