'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type TouchEvent,
} from 'react';

import type { MediaAssetDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';
import { extractYouTubeVideoId, youTubeEmbedUrl, youTubeThumbnailUrl } from '../utils/youtube';

const AUTO_SLIDE_MS = 4000;
const SWIPE_THRESHOLD_PX = 48;

type GalleryItem =
  | { key: string; kind: 'image'; asset: MediaAssetDto; label: string }
  | { key: string; kind: 'video360'; asset: MediaAssetDto; label: string }
  | { key: string; kind: 'youtube'; videoId: string; label: string };

export interface GemstoneMediaGalleryProps {
  featuredImage: MediaAssetDto;
  galleryImages?: MediaAssetDto[];
  video360?: MediaAssetDto;
  youtubeVideoUrl?: string;
  className?: string;
}

function buildGalleryItems({
  featuredImage,
  galleryImages,
  video360,
  youtubeVideoUrl,
}: GemstoneMediaGalleryProps): GalleryItem[] {
  const items: GalleryItem[] = [
    {
      key: `featured-${featuredImage.id}`,
      kind: 'image',
      asset: featuredImage,
      label: 'Featured image',
    },
  ];

  for (const asset of galleryImages ?? []) {
    items.push({
      key: `gallery-${asset.id}`,
      kind: 'image',
      asset,
      label: asset.alt || 'Gallery image',
    });
  }

  if (video360) {
    items.push({
      key: `video360-${video360.id}`,
      kind: 'video360',
      asset: video360,
      label: video360.alt || '360° video',
    });
  }

  const youtubeId = youtubeVideoUrl ? extractYouTubeVideoId(youtubeVideoUrl) : null;
  if (youtubeId) {
    items.push({
      key: `youtube-${youtubeId}`,
      kind: 'youtube',
      videoId: youtubeId,
      label: 'YouTube video',
    });
  }

  return items;
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {direction === 'left' ? (
        <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function PlayOverlay({ label }: { label: string }): ReactElement {
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/20">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-ivory/80 bg-ink/40 text-ivory backdrop-blur-sm">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-current">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

function GalleryThumbnail({
  item,
  isActive,
  onSelect,
}: {
  item: GalleryItem;
  isActive: boolean;
  onSelect: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`View ${item.label}`}
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'relative h-16 w-16 shrink-0 overflow-hidden border-2 bg-ink/5 transition duration-300',
        isActive ? 'border-gold opacity-100' : 'border-transparent opacity-60 hover:opacity-100',
      )}
    >
      {item.kind === 'image' ? (
        <CmsImage asset={item.asset} className="h-full w-full object-cover" sizes="4rem" />
      ) : null}
      {item.kind === 'video360' ? (
        <>
          <video
            src={item.asset.urls.original}
            preload="metadata"
            muted
            playsInline
            className="h-full w-full object-cover"
            aria-hidden="true"
          />
          <PlayOverlay label="Play 360° video" />
        </>
      ) : null}
      {item.kind === 'youtube' ? (
        <>
          <img
            src={youTubeThumbnailUrl(item.videoId)}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <PlayOverlay label="Play YouTube video" />
        </>
      ) : null}
    </button>
  );
}

function Video360Slide({
  asset,
  isActive,
  isPlaying,
  onPlayRequest,
  onPlayingChange,
  onUserInteraction,
}: {
  asset: MediaAssetDto;
  isActive: boolean;
  isPlaying: boolean;
  onPlayRequest: () => void;
  onPlayingChange: (playing: boolean) => void;
  onUserInteraction: () => void;
}): ReactElement {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isActive && videoRef.current) {
      videoRef.current.pause();
      onPlayingChange(false);
    }
  }, [isActive, onPlayingChange]);

  if (isPlaying) {
    return (
      <video
        ref={videoRef}
        src={asset.urls.original}
        controls
        playsInline
        autoPlay
        className="h-full w-full object-contain bg-ink"
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
        onEnded={() => onPlayingChange(false)}
      />
    );
  }

  return (
    <button
      type="button"
      className="relative h-full w-full"
      aria-label={`Play ${asset.alt || '360° video'}`}
      onClick={() => {
        onUserInteraction();
        onPlayRequest();
      }}
    >
      <video
        src={asset.urls.original}
        preload="metadata"
        muted
        playsInline
        className="h-full w-full object-cover"
        aria-hidden="true"
      />
      <PlayOverlay label="Play 360° video" />
    </button>
  );
}

function YouTubeSlide({
  videoId,
  isActive,
  isLoaded,
  onLoadRequest,
  onUserInteraction,
}: {
  videoId: string;
  isActive: boolean;
  isLoaded: boolean;
  onLoadRequest: () => void;
  onUserInteraction: () => void;
}): ReactElement {
  if (isLoaded && isActive) {
    return (
      <iframe
        src={youTubeEmbedUrl(videoId)}
        title="YouTube video"
        className="h-full w-full bg-ink"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      className="relative h-full w-full"
      aria-label="Play YouTube video"
      onClick={() => {
        onUserInteraction();
        onLoadRequest();
      }}
    >
      <img
        src={youTubeThumbnailUrl(videoId)}
        alt=""
        className="h-full w-full object-cover"
        loading={isActive ? 'eager' : 'lazy'}
        decoding="async"
      />
      <PlayOverlay label="Play YouTube video" />
    </button>
  );
}

/** Luxury product media gallery — images, 360° video, and YouTube embed. */
export function GemstoneMediaGallery(props: GemstoneMediaGalleryProps): ReactElement {
  const { className, featuredImage, galleryImages, video360, youtubeVideoUrl } = props;
  const items = useMemo(
    () => buildGalleryItems({ featuredImage, galleryImages, video360, youtubeVideoUrl }),
    [featuredImage, galleryImages, video360, youtubeVideoUrl],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(true);
  const [video360Playing, setVideo360Playing] = useState(false);
  const [activeVideo360Index, setActiveVideo360Index] = useState<number | null>(null);
  const [loadedYouTube, setLoadedYouTube] = useState<Set<string>>(() => new Set());
  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  const itemCount = items.length;
  const hasMultiple = itemCount > 1;
  const activeItem = items[activeIndex]!;

  const stopAutoPlay = useCallback(() => {
    setAutoPlayEnabled(false);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const normalized = ((index % itemCount) + itemCount) % itemCount;
      setActiveIndex(normalized);
      setVideo360Playing(false);
      setActiveVideo360Index(null);
      setIsZoomed(false);
    },
    [itemCount],
  );

  const goNext = useCallback(() => {
    stopAutoPlay();
    goTo(activeIndex + 1);
  }, [activeIndex, goTo, stopAutoPlay]);

  const goPrev = useCallback(() => {
    stopAutoPlay();
    goTo(activeIndex - 1);
  }, [activeIndex, goTo, stopAutoPlay]);

  const selectSlide = useCallback(
    (index: number) => {
      stopAutoPlay();
      goTo(index);
    },
    [goTo, stopAutoPlay],
  );

  const resumeAutoPlay = useCallback(() => {
    setAutoPlayEnabled(true);
  }, []);

  const closeFullscreen = useCallback(() => {
    setIsFullscreen(false);
    setIsZoomed(false);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeFullscreen();
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeFullscreen, goNext, goPrev, isFullscreen]);

  useEffect(() => {
    if (!autoPlayEnabled || video360Playing || !hasMultiple) return undefined;

    // Respect users who prefer reduced motion — do not auto-advance.
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % itemCount);
      setVideo360Playing(false);
      setActiveVideo360Index(null);
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [autoPlayEnabled, video360Playing, hasMultiple, itemCount]);

  useEffect(() => {
    const node = regionRef.current;
    if (!node) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      }
    };

    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX == null || endX == null) return;

    const delta = startX - endX;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;

    if (delta > 0) goNext();
    else goPrev();
  };

  return (
    <div
      ref={regionRef}
      tabIndex={0}
      className={cn('outline-none', className)}
      aria-roledescription="carousel"
      aria-label="Gemstone media gallery"
    >
      <div
        className="relative aspect-square overflow-hidden bg-ink/5"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {items.map((item, index) => (
          <div
            key={item.key}
            aria-hidden={index !== activeIndex}
            className={cn(
              'absolute inset-0 transition-opacity duration-500 ease-in-out',
              index === activeIndex ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
            )}
          >
            {item.kind === 'image' ? (
              <button
                type="button"
                className="h-full w-full cursor-zoom-in"
                aria-label={`Zoom ${item.label}`}
                onClick={() => {
                  stopAutoPlay();
                  setIsZoomed(true);
                  setIsFullscreen(true);
                }}
              >
                <CmsImage
                  asset={item.asset}
                  className={cn(
                    'h-full w-full object-cover transition-transform duration-500',
                    isZoomed && index === activeIndex && 'scale-110',
                  )}
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </button>
            ) : null}
            {item.kind === 'video360' ? (
              <Video360Slide
                asset={item.asset}
                isActive={index === activeIndex}
                isPlaying={activeVideo360Index === index && video360Playing}
                onPlayRequest={() => {
                  setActiveVideo360Index(index);
                  setVideo360Playing(true);
                }}
                onPlayingChange={setVideo360Playing}
                onUserInteraction={stopAutoPlay}
              />
            ) : null}
            {item.kind === 'youtube' ? (
              <YouTubeSlide
                videoId={item.videoId}
                isActive={index === activeIndex}
                isLoaded={loadedYouTube.has(item.key)}
                onLoadRequest={() => setLoadedYouTube((prev) => new Set(prev).add(item.key))}
                onUserInteraction={stopAutoPlay}
              />
            ) : null}
          </div>
        ))}

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous media"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 border border-line/80 bg-ivory/90 p-2 text-ink shadow-sm backdrop-blur-sm transition hover:border-gold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next media"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 border border-line/80 bg-ivory/90 p-2 text-ink shadow-sm backdrop-blur-sm transition hover:border-gold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <ChevronIcon direction="right" />
            </button>
          </>
        ) : null}

        {activeItem.kind === 'image' ? (
          <button
            type="button"
            onClick={() => {
              stopAutoPlay();
              setIsFullscreen(true);
              setIsZoomed(true);
            }}
            aria-label="Open fullscreen viewer"
            className="absolute right-3 top-3 z-20 border border-line/80 bg-ivory/90 px-3 py-1.5 text-xs uppercase tracking-luxe text-ink shadow-sm backdrop-blur-sm transition hover:border-gold hover:text-gold"
          >
            Fullscreen
          </button>
        ) : null}

        {!autoPlayEnabled && hasMultiple ? (
          <button
            type="button"
            onClick={resumeAutoPlay}
            aria-label="Resume automatic slideshow"
            className="absolute bottom-4 right-4 z-20 flex items-center gap-2 border border-gold/60 bg-ivory/95 px-3 py-1.5 text-xs uppercase tracking-luxe text-ink shadow-sm backdrop-blur-sm transition hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play
          </button>
        ) : null}

        {hasMultiple ? (
          <p
            className="pointer-events-none absolute bottom-4 left-4 z-20 bg-ivory/80 px-2 py-1 text-xs uppercase tracking-luxe text-muted backdrop-blur-sm"
            aria-live="polite"
          >
            {activeIndex + 1} / {itemCount}
          </p>
        ) : null}
      </div>

      {hasMultiple ? (
        <div
          className="mt-4 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Gallery thumbnails"
        >
          {items.map((item, index) => (
            <GalleryThumbnail
              key={item.key}
              item={item}
              isActive={index === activeIndex}
              onSelect={() => selectSlide(index)}
            />
          ))}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {activeItem.label}
      </p>

      {isFullscreen && activeItem.kind === 'image' ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen gemstone image"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4"
          onClick={closeFullscreen}
        >
          <button
            type="button"
            onClick={closeFullscreen}
            aria-label="Close fullscreen viewer"
            className="absolute right-4 top-4 border border-ivory/40 px-3 py-1.5 text-xs uppercase tracking-luxe text-ivory transition hover:border-gold hover:text-gold"
          >
            Close
          </button>
          {hasMultiple ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous media"
                className="absolute left-4 top-1/2 -translate-y-1/2 border border-ivory/40 p-2 text-ivory transition hover:border-gold hover:text-gold"
              >
                <ChevronIcon direction="left" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  goNext();
                }}
                aria-label="Next media"
                className="absolute right-4 top-1/2 -translate-y-1/2 border border-ivory/40 p-2 text-ivory transition hover:border-gold hover:text-gold"
              >
                <ChevronIcon direction="right" />
              </button>
            </>
          ) : null}
          <button
            type="button"
            className="relative max-h-[90vh] max-w-[90vw] overflow-auto"
            aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
            onClick={(event) => {
              event.stopPropagation();
              setIsZoomed((value) => !value);
            }}
          >
            <CmsImage
              asset={activeItem.asset}
              className={cn(
                'max-h-[90vh] w-auto max-w-[90vw] object-contain transition-transform duration-300',
                isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in',
              )}
              sizes="90vw"
            />
          </button>
        </div>
      ) : null}
    </div>
  );
}
