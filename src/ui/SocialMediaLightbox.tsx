import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, Play } from 'lucide-react';

interface SocialMediaLightboxProps {
  source: 'instagram' | 'tiktok';
  mediaUrl: string;
  thumbnailUrl?: string | null;
  mediaType?: 'image' | 'video';
  caption?: string;
  permalink?: string;
  onClose: () => void;
}

// Transform Cloudinary .mov URL to .mp4 for browser compatibility
function getPlayableVideoUrl(url: string): string {
  if (!url) return url;
  // Cloudinary URL transformation: insert f_mp4,q_auto before /v{version}/
  // Example: .../video/upload/v123/.../file.mov -> .../video/upload/f_mp4,q_auto/v123/.../file.mp4
  return url
    .replace(/\/video\/upload\/(v\d+)\//, '/video/upload/f_mp4,q_auto/$1/')
    .replace(/\.mov(\?|$)/, '.mp4$1');
}

export default function SocialMediaLightbox({ source, mediaUrl, thumbnailUrl, mediaType, caption, permalink, onClose }: SocialMediaLightboxProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isVideo = mediaType === 'video';
  const imgSrc = thumbnailUrl || mediaUrl;
  const videoSrc = isVideo ? getPlayableVideoUrl(mediaUrl) : '';
  const [videoError, setVideoError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    const cap = captionRef.current;
    if (!overlay || !panel) return;

    overlay.style.opacity = '0';
    overlay.style.backdropFilter = 'blur(0px)';
    panel.style.transform = 'scale(0.92) translateY(12px)';
    panel.style.opacity = '0';
    if (cap) {
      cap.style.transform = 'translateY(10px)';
      cap.style.opacity = '0';
    }

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.style.transition = 'opacity 0.25s ease, backdrop-filter 0.3s ease';
        overlay.style.opacity = '1';
        overlay.style.backdropFilter = 'blur(12px)';
        panel.style.transition = 'transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease';
        panel.style.transform = 'scale(1) translateY(0)';
        panel.style.opacity = '1';
        if (cap) {
          cap.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.12s, opacity 0.25s ease 0.12s';
          cap.style.transform = 'translateY(0)';
          cap.style.opacity = '1';
        }
      });
    });

    return () => cancelAnimationFrame(raf);
  }, []);

  const handleClose = () => {
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) {
      onClose();
      return;
    }
    overlay.style.transition = 'opacity 0.2s ease, backdrop-filter 0.2s ease';
    overlay.style.opacity = '0';
    overlay.style.backdropFilter = 'blur(0px)';
    panel.style.transition = 'transform 0.2s ease, opacity 0.18s ease';
    panel.style.transform = 'scale(0.95) translateY(8px)';
    panel.style.opacity = '0';
    window.setTimeout(onClose, 210);
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const lightbox = (
    <div
      ref={overlayRef}
      onClick={handleClose}
      className="fixed inset-0 z-[9999] flex min-h-screen w-screen items-center justify-center bg-slate-950/80 px-3 py-4 sm:px-6 sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-label={caption || `${source === 'instagram' ? 'Instagram' : 'TikTok'} post`}
      style={{ opacity: 0 }}
    >
      <div
        ref={panelRef}
        onClick={(event) => event.stopPropagation()}
        className="relative flex h-full max-h-[calc(100vh-2rem)] w-full max-w-7xl flex-col items-center justify-center"
        style={{ opacity: 0, transform: 'scale(0.92) translateY(12px)' }}
      >
        <button
          onClick={handleClose}
          aria-label="Tutup"
          className="absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white shadow-xl backdrop-blur-md transition-all duration-300 hover:rotate-90 hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white/70"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex max-h-full w-full flex-1 items-center justify-center overflow-hidden rounded-2xl">
          {isVideo ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {videoError ? (
                // Fallback: show thumbnail with play button + error message
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={thumbnailUrl || imgSrc}
                    alt={caption || 'Video thumbnail'}
                    className="max-h-[calc(100vh-7rem)] max-w-full rounded-2xl object-contain shadow-2xl shadow-black/60"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl">
                    <div className="bg-red-500 text-white px-4 py-2 rounded-lg mb-2">
                      Video tidak dapat diputar
                    </div>
                    <a
                      href={permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-gray-900 hover:bg-white transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Buka di {source === 'instagram' ? 'Instagram' : 'TikTok'}
                    </a>
                  </div>
                </div>
              ) : (
                // Normal video player
                <>
                  <video
                    ref={videoRef}
                    poster={thumbnailUrl || undefined}
                    controls
                    playsInline
                    preload="auto"
                    onPlay={() => setIsPlaying(true)}
                    onPlaying={() => {
                      setIsPlaying(true);
                      setIsBuffering(false);
                    }}
                    onWaiting={() => setIsBuffering(true)}
                    onPause={() => setIsPlaying(false)}
                    onSeeked={() => setIsBuffering(false)}
                    onCanPlay={() => setIsBuffering(false)}
                    onError={(e) => {
                      console.error('Video load error:', e);
                      setVideoError(true);
                    }}
                    className="max-h-[calc(100vh-7rem)] max-w-full rounded-2xl object-contain shadow-2xl shadow-black/60"
                  >
                    <source src={videoSrc} type="video/mp4" />
                    <source src={mediaUrl} type="video/quicktime" />
                  </video>
                  {/* Buffering Loading Indicator */}
                  {isBuffering && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl pointer-events-none">
                      <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/25 border-t-white"></div>
                    </div>
                  )}
                  {/* Play button overlay - shown when video is paused and not buffering */}
                  {!isPlaying && !videoError && !isBuffering && (
                    <button
                      onClick={() => videoRef.current?.play()}
                      className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-2xl group hover:bg-black/30 transition-colors"
                    >
                      <div className="w-20 h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
                        <Play className="w-10 h-10 text-gray-900 ml-1" fill="currentColor" />
                      </div>
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <img
              src={imgSrc}
              alt={caption || 'Social media post'}
              className="max-h-[calc(100vh-7rem)] max-w-full rounded-2xl object-contain shadow-2xl shadow-black/60"
              draggable={false}
            />
          )}
        </div>

        <div className="mt-3 flex flex-col items-center gap-2">
          {caption && (
            <p
              ref={captionRef}
              className="max-w-3xl rounded-xl bg-black/55 px-5 py-3 text-center text-sm font-medium text-white backdrop-blur-md border border-white/10 shadow-lg max-h-[120px] overflow-y-auto leading-relaxed"
              style={{ opacity: 0, transform: 'translateY(10px)' }}
            >
              {caption}
            </p>
          )}
          {permalink && (
            <a
              href={permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md hover:bg-black/50 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat di {source === 'instagram' ? 'Instagram' : 'TikTok'}
            </a>
          )}
        </div>

        <div className="pointer-events-none absolute bottom-2 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-xs text-white/70 backdrop-blur-sm sm:flex">
          <span>ESC atau klik luar untuk menutup</span>
        </div>
      </div>
    </div>
  );

  return createPortal(lightbox, document.body);
}
