import React, { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { Skeleton } from "./Skeleton";

export interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallbackSrc?: string;
  fallbackIcon?: React.ReactNode;
  fallbackText?: string | null;
  wrapperClassName?: string;
  withOutline?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc,
  fallbackIcon,
  fallbackText = null,
  wrapperClassName = "",
  className = "",
  withOutline = false,
  alt = "",
  loading = "lazy",
  onLoad,
  onError,
  ...props
}) => {
  const primarySrc = typeof src === "string" ? src.trim() : "";
  const backupSrc = typeof fallbackSrc === "string" ? fallbackSrc.trim() : "";
  const initialSrc = primarySrc || backupSrc;

  const imgRef = useRef<HTMLImageElement | null>(null);
  const [activeSrc, setActiveSrc] = useState(initialSrc);
  const [triedFallback, setTriedFallback] = useState(!primarySrc && Boolean(backupSrc));
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    initialSrc ? "loading" : "error"
  );

  useEffect(() => {
    const nextPrimary = typeof src === "string" ? src.trim() : "";
    const nextBackup = typeof fallbackSrc === "string" ? fallbackSrc.trim() : "";
    const nextSrc = nextPrimary || nextBackup;
    setActiveSrc(nextSrc);
    setTriedFallback(!nextPrimary && Boolean(nextBackup));

    if (!nextSrc) {
      setStatus("error");
      return;
    }

    const img = imgRef.current;
    if (img && img.complete && img.getAttribute("src") === nextSrc) {
      setStatus(img.naturalWidth > 0 ? "loaded" : "error");
      return;
    }

    setStatus("loading");
  }, [src, fallbackSrc]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (!triedFallback && backupSrc && activeSrc !== backupSrc) {
      setTriedFallback(true);
      setActiveSrc(backupSrc);
      setStatus("loading");
      return;
    }
    setStatus("error");
    onError?.(e);
  };

  return (
    <div
      className={`relative overflow-hidden bg-slate-100 ${
        withOutline ? "outline outline-1 -outline-offset-1 outline-black/10" : ""
      } ${wrapperClassName}`}
    >
      {status === "loading" && (
        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      )}

      {status === "error" ? (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-slate-100 px-3 text-center text-slate-400"
          role="img"
          aria-label={alt || fallbackText || "Gambar tidak tersedia"}
        >
          {fallbackIcon ?? <ImageOff className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />}
          {fallbackText && (
            <span className="text-xs font-medium text-slate-500">{fallbackText}</span>
          )}
        </div>
      ) : (
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={loading}
          className={`h-full w-full object-cover transition-opacity duration-200 motion-reduce:transition-none ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          } ${className}`}
          onLoad={(e) => {
            setStatus("loaded");
            onLoad?.(e);
          }}
          onError={handleError}
          {...props}
        />
      )}
    </div>
  );
};

export default SafeImage;
