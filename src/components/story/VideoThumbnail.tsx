/* eslint-disable @next/next/no-img-element -- i.ytimg.com thumbnails are already
   small JPEGs; plain <img> avoids spending Vercel image-optimization quota. */
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { youTubeThumbnailUrl, type VideoOrientation } from "@/lib/youtube";

/**
 * Fills its (relative, overflow-hidden) parent with a video poster plus a play
 * badge. Works for any frame shape and both video orientations:
 *
 * - Custom cover: shown as-is (object-cover).
 * - Landscape: YouTube's hqdefault is 4:3 with black bars above and below the
 *   16:9 picture; scaling it by 4/3 crops the bars away.
 * - Portrait: hqdefault holds the 9:16 picture between black side bars. A
 *   centered 9:16 box with object-cover shows exactly that picture, over a
 *   blurred copy that fills the rest of the frame.
 */
export function VideoThumbnail({
  youtubeId,
  orientation,
  coverUrl,
  alt,
  imageClassName,
  badgeSize = "md",
  hideBadge = false,
}: {
  youtubeId: string;
  orientation: VideoOrientation;
  coverUrl?: string | null;
  alt: string;
  /** Extra classes for the visible image (e.g. hover effects). */
  imageClassName?: string;
  badgeSize?: "sm" | "md";
  /** For tiny thumbnails where a play button would cover the picture. */
  hideBadge?: boolean;
}) {
  const thumb = youTubeThumbnailUrl(youtubeId);

  return (
    <div className="absolute inset-0 bg-canvas">
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={alt}
          loading="lazy"
          className={cn("absolute inset-0 h-full w-full object-cover", imageClassName)}
        />
      ) : orientation === "portrait" ? (
        <>
          <img
            src={thumb}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover scale-150 blur-xl opacity-40"
          />
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 aspect-[9/16] h-full overflow-hidden">
            <img
              src={thumb}
              alt={alt}
              loading="lazy"
              className={cn("h-full w-full object-cover", imageClassName)}
            />
          </div>
        </>
      ) : (
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={thumb}
            alt={alt}
            loading="lazy"
            className={cn(
              "absolute inset-0 h-full w-full object-cover scale-[1.34]",
              imageClassName
            )}
          />
        </div>
      )}

      {hideBadge ? null : (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span
            className={cn(
              "flex items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/30 backdrop-blur-sm transition-colors group-hover:bg-accent",
              badgeSize === "sm" ? "h-9 w-9" : "h-12 w-12"
            )}
          >
            <Play
              className={cn(
                "fill-current translate-x-[1px]",
                badgeSize === "sm" ? "h-3.5 w-3.5" : "h-4.5 w-4.5"
              )}
              aria-hidden="true"
            />
          </span>
        </div>
      )}
    </div>
  );
}
