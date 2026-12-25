"use client";

import * as React from "react";
import { motion } from "motion/react";
import type { FlowCol, FlowDiagramSpec, FlowNodeKind } from "@/data/projects";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

const KIND_META: Record<FlowNodeKind, { label: string; symbol: string }> = {
  input: { label: "INLET", symbol: "→" },
  process: { label: "STAGE", symbol: "■" },
  decision: { label: "DECISION", symbol: "◇" },
  store: { label: "STATE", symbol: "▤" },
  output: { label: "OUTPUT", symbol: "●" },
};

const COL_X: Record<FlowCol, number> = {
  left: 144,
  center: 300,
  right: 456,
};

const COL_LEFT_PCT: Record<FlowCol, string> = {
  left: "24%",
  center: "50%",
  right: "76%",
};

export function CaseStudyArchitecture({
  diagram,
  compact = false,
}: {
  diagram: FlowDiagramSpec;
  compact?: boolean;
}) {
  const uid = React.useId().replaceAll(":", "");
  const mutedMarkerId = `flow-arrow-muted-${uid}`;
  const accentMarkerId = `flow-arrow-accent-${uid}`;

  const [selectedId, setSelectedId] = React.useState<string>(
    diagram.nodes[0]?.id ?? ""
  );

  const activeId = diagram.nodes.some((n) => n.id === selectedId)
    ? selectedId
    : diagram.nodes[0]?.id ?? "";

  const activeNode = diagram.nodes.find((n) => n.id === activeId);

  const maxRow = Math.max(...diagram.nodes.map((n) => n.row), 0);
  const CARD_H = compact ? 54 : 62;
  const ROW_GAP = compact ? 38 : 44;
  const PAD_Y = compact ? 14 : 18;
  const totalHeight =
    PAD_Y * 2 + (maxRow + 1) * CARD_H + maxRow * ROW_GAP;

  const getRowTop = (row: number) => PAD_Y + row * (CARD_H + ROW_GAP);

  const connectedNodeIds = new Set<string>([activeId]);
  diagram.edges.forEach((edge) => {
    if (edge.from === activeId || edge.to === activeId) {
      connectedNodeIds.add(edge.from);
      connectedNodeIds.add(edge.to);
    }
  });

  return (
    <div className="border border-hairline bg-surface rounded-[2px] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-hairline bg-canvas/60 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink min-w-0">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
          <span className="truncate">{diagram.title}</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted shrink-0">
          Click nodes
        </span>
      </div>

      {/* Mermaid-Style Flowchart Canvas */}
      <div className="bg-drafting-grid px-3 sm:px-5 py-3 overflow-x-auto">
        <div
          className="relative w-full min-w-[360px]"
          style={{ height: `${totalHeight}px` }}
        >
          {/* SVG Directional Connectors & Arrowheads with per-instance unique IDs */}
          <svg
            viewBox={`0 0 600 ${totalHeight}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <marker
                id={mutedMarkerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="rgba(242,239,233,0.34)" />
              </marker>
              <marker
                id={accentMarkerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#df6d2d" />
              </marker>
            </defs>

            {diagram.edges.map((edge) => {
              const from = diagram.nodes.find((n) => n.id === edge.from);
              const to = diagram.nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;

              const isLit = edge.from === activeId || edge.to === activeId;
              const isAccent = isLit || edge.tone === "accent";

              const x1 = COL_X[from.col];
              const y1Bottom = getRowTop(from.row) + CARD_H;
              const x2 = COL_X[to.col];
              const y2Top = getRowTop(to.row);

              let d = "";
              if (from.row === to.row) {
                // Horizontal merge connector on the same row
                const yMid = getRowTop(from.row) + CARD_H / 2;
                const dir = x2 > x1 ? 1 : -1;
                const halfCard = 124;
                const startX = x1 + dir * halfCard;
                const endX = x2 - dir * (halfCard + 3);
                d = `M ${startX} ${yMid} L ${endX} ${yMid}`;
              } else if (x1 === x2) {
                d = `M ${x1} ${y1Bottom} L ${x2} ${y2Top - 3}`;
              } else {
                const midY = y1Bottom + Math.round(ROW_GAP * 0.42);
                const radius = 6;
                const dir = x2 > x1 ? 1 : -1;
                d = [
                  `M ${x1} ${y1Bottom}`,
                  `L ${x1} ${midY - radius}`,
                  `Q ${x1} ${midY} ${x1 + dir * radius} ${midY}`,
                  `L ${x2 - dir * radius} ${midY}`,
                  `Q ${x2} ${midY} ${x2} ${midY + radius}`,
                  `L ${x2} ${y2Top - 3}`,
                ].join(" ");
              }

              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={
                      isLit
                        ? "#df6d2d"
                        : isAccent
                          ? "rgba(223, 109, 45, 0.45)"
                          : "rgba(242, 239, 233, 0.22)"
                    }
                    strokeWidth={isLit ? "2" : "1.25"}
                    markerEnd={
                      isAccent
                        ? `url(#${accentMarkerId})`
                        : `url(#${mutedMarkerId})`
                    }
                    vectorEffect="non-scaling-stroke"
                  />
                  {isLit ? (
                    <motion.path
                      d={d}
                      fill="none"
                      stroke="#ffd7b8"
                      strokeWidth="1.5"
                      strokeDasharray="6 14"
                      animate={{ strokeDashoffset: [20, 0] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      vectorEffect="non-scaling-stroke"
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* Crisp Edge Label Pills Positioned Along Connectors */}
          {diagram.edges.map((edge) => {
            if (!edge.label) return null;
            const from = diagram.nodes.find((n) => n.id === edge.from);
            const to = diagram.nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;

            const isLit = edge.from === activeId || edge.to === activeId;
            const y1Bottom = getRowTop(from.row) + CARD_H;
            const y2Top = getRowTop(to.row);

            let topPx = (y1Bottom + y2Top) / 2;
            let leftPct = "50%";

            if (from.row === to.row) {
              // Sit slightly above the horizontal merge connector so it never overlaps cards
              topPx = getRowTop(from.row) + CARD_H / 2 - 14;
              leftPct = "50%";
            } else if (from.col !== to.col) {
              topPx = y1Bottom + ROW_GAP * 0.44;
              leftPct = to.col === "left" ? "24%" : "76%";
            } else {
              leftPct = COL_LEFT_PCT[to.col];
            }

            return (
              <span
                key={`lbl-${edge.from}-${edge.to}`}
                style={{ top: `${topPx}px`, left: leftPct }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] rounded-[2px] border whitespace-nowrap transition-colors ${
                  isLit
                    ? "border-accent bg-canvas text-accent"
                    : "border-hairline-strong bg-canvas/95 text-ink-muted"
                }`}
              >
                {edge.label}
              </span>
            );
          })}

          {/* Architectural Node Cards */}
          {diagram.nodes.map((node) => {
            const isSelected = node.id === activeId;
            const isConnected = connectedNodeIds.has(node.id);
            const isDecision = node.kind === "decision";
            const meta = KIND_META[node.kind];
            const widthClass =
              node.col === "center"
                ? "w-[54%] sm:w-[46%]"
                : "w-[41%] sm:w-[41%]";

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedId(node.id)}
                style={{
                  top: `${getRowTop(node.row)}px`,
                  left: COL_LEFT_PCT[node.col],
                  height: `${CARD_H}px`,
                }}
                className={`absolute -translate-x-1/2 z-20 ${widthClass} px-3 py-2 border rounded-[2px] text-left flex flex-col justify-center transition-all cursor-pointer ${
                  isSelected
                    ? "border-accent bg-surface-elevated shadow-[0_0_18px_rgba(223,109,45,0.16),0_0_0_1px_rgba(223,109,45,0.45)]"
                    : isDecision
                      ? "border-accent/45 bg-canvas/95 hover:border-accent"
                      : isConnected
                        ? "border-hairline-strong bg-canvas/95 hover:border-accent/70"
                        : "border-hairline bg-canvas/90 hover:border-hairline-strong"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.13em] flex items-center gap-1 ${
                      isDecision || isSelected
                        ? "text-accent"
                        : "text-ink-muted"
                    }`}
                  >
                    <span aria-hidden="true">{meta.symbol}</span>
                    <span>{meta.label}</span>
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                      isSelected
                        ? "bg-accent"
                        : isDecision
                          ? "bg-accent/55"
                          : "bg-hairline-strong"
                    }`}
                  />
                </div>
                <div className="mt-0.5 text-xs sm:text-[13px] font-medium text-ink truncate">
                  {node.label}
                </div>
                {!compact ? (
                  <div className="font-mono text-[10px] text-ink-muted truncate">
                    {node.sublabel}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Decision Insight Footer */}
      {activeNode ? (
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0.4, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          className="px-4 py-3 border-t border-hairline bg-canvas/80 flex items-start gap-2.5 text-xs leading-relaxed"
        >
          <span className="font-mono text-accent uppercase tracking-[0.12em] shrink-0">
            {KIND_META[activeNode.kind].symbol} {activeNode.label}:
          </span>
          <span className="text-ink-secondary">{activeNode.detail}</span>
        </motion.div>
      ) : null}
    </div>
  );
}
