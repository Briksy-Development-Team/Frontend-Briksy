import { useState } from 'react';
import largerspace from '../../assets/lazy/largerspace.svg';
import smallerspacesvg from '../../assets/lazy/smallerspacesvg.svg';
import { resolveMediaUrl } from '../../utils/mediaUrl';

/**
 * Drop-in replacement for <img> that lazy-loads by default, shows the warm
 * skeleton shimmer while fetching, and falls back to lazy placeholder SVGs if empty/failed.
 */
export function SafeImage({
  src,
  alt = '',
  fallback,
  size = 'large',
  className = '',
  style,
  loading = 'lazy',
  decoding = 'async',
  draggable,
  onLoad: externalOnLoad,
  onError: externalOnError,
  ...rest
}: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string | null;
  fallback?: string;
  size?: 'large' | 'small';
}) {
  const defaultFallback = size === 'small' ? smallerspacesvg : largerspace;
  const resolvedFallback = fallback ?? defaultFallback;
  const resolvedSrc = resolveMediaUrl(src) || resolvedFallback;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const isFailed = failedSrc === resolvedSrc;
  const displaySrc = isFailed ? resolvedFallback : resolvedSrc;
  const showSkeleton = displaySrc !== resolvedFallback && loadedSrc !== displaySrc;

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setLoadedSrc(displaySrc);
    externalOnLoad?.(e);
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (!isFailed) setFailedSrc(resolvedSrc);
    externalOnError?.(e);
  };

  return (
    <img
      src={displaySrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      className={`${showSkeleton ? 'animate-pulse motion-reduce:animate-none bg-skeleton-warm' : ''} ${className}`}
      style={style}
      onLoad={handleLoad}
      onError={handleError}
      {...rest}
    />
  );
}
