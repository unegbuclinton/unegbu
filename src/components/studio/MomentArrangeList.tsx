"use client";

import * as React from "react";
import { Reorder, useDragControls } from "motion/react";
import { ArrowDown, ArrowUp, GripVertical, PlayCircle } from "lucide-react";
import { parseYouTubeUrl } from "@/lib/youtube";
import { VideoThumbnail } from "@/components/story/VideoThumbnail";
import type { StudioMomentRow } from "@/components/studio/StudioWorkspace";

/**
 * Vertical list for arranging Story moments. Drag by the grip (mouse or
 * touch), or use the arrow buttons (keyboard and precise moves). The order
 * here is the order on the homepage, left to right.
 */
export function MomentArrangeList({
  items,
  onChange,
  disabled = false,
}: {
  items: StudioMomentRow[];
  onChange: (next: StudioMomentRow[]) => void;
  disabled?: boolean;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  return (
    <Reorder.Group
      axis="y"
      values={items}
      onReorder={onChange}
      className="space-y-2"
    >
      {items.map((moment, index) => (
        <ArrangeRow
          key={moment.id}
          moment={moment}
          index={index}
          total={items.length}
          disabled={disabled}
          onMove={(to) => move(index, to)}
        />
      ))}
    </Reorder.Group>
  );
}

function ArrangeRow({
  moment,
  index,
  total,
  disabled,
  onMove,
}: {
  moment: StudioMomentRow;
  index: number;
  total: number;
  disabled: boolean;
  onMove: (to: number) => void;
}) {
  const controls = useDragControls();
  const video = parseYouTubeUrl(moment.videoUrl);

  return (
    <Reorder.Item
      value={moment}
      dragListener={false}
      dragControls={controls}
      className="relative flex items-center gap-3 border border-hairline bg-surface rounded-[2px] p-2 pr-3 select-none"
      whileDrag={{
        scale: 1.015,
        boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
        zIndex: 10,
      }}
    >
      <button
        type="button"
        aria-label={`Drag to reorder ${moment.title}`}
        disabled={disabled}
        onPointerDown={(e) => {
          if (!disabled) controls.start(e);
        }}
        className="h-12 w-7 shrink-0 flex items-center justify-center text-ink-muted hover:text-accent cursor-grab active:cursor-grabbing touch-none disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <GripVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-accent">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[2px] border border-hairline bg-drafting-grid">
        {video ? (
          <VideoThumbnail
            youtubeId={video.id}
            orientation={moment.videoOrientation}
            coverUrl={moment.imageUrl || null}
            alt=""
            badgeSize="sm"
            hideBadge
          />
        ) : moment.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={moment.imageUrl}
            alt=""
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm text-ink">{moment.title}</div>
        <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          <span className="truncate">{moment.tag}</span>
          {video ? (
            <span className="inline-flex items-center gap-1 text-ink-secondary">
              <PlayCircle className="h-3 w-3" aria-hidden="true" />
              Video
            </span>
          ) : null}
          {!moment.published ? <span>· Draft</span> : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onMove(index - 1)}
          disabled={disabled || index === 0}
          aria-label={`Move ${moment.title} up`}
          className="h-8 w-8 flex items-center justify-center border border-hairline rounded-[2px] text-ink-secondary hover:text-accent hover:border-accent transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-ink-secondary disabled:hover:border-hairline"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index + 1)}
          disabled={disabled || index === total - 1}
          aria-label={`Move ${moment.title} down`}
          className="h-8 w-8 flex items-center justify-center border border-hairline rounded-[2px] text-ink-secondary hover:text-accent hover:border-accent transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-ink-secondary disabled:hover:border-hairline"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </Reorder.Item>
  );
}
