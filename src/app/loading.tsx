export default function Loading() {
  return (
    <div
      className="atelier-container py-24 md:py-32"
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
    >
      <div className="space-y-6 animate-pulse">
        <div className="h-3 w-36 bg-surface-elevated rounded-[2px]" />
        <div className="h-12 w-3/4 max-w-2xl bg-surface-elevated rounded-[2px]" />
        <div className="h-4 w-1/2 max-w-lg bg-surface rounded-[2px]" />
        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-40 bg-surface border border-hairline rounded-[2px]" />
          <div className="h-40 bg-surface border border-hairline rounded-[2px]" />
          <div className="h-40 bg-surface border border-hairline rounded-[2px]" />
        </div>
      </div>
    </div>
  );
}
