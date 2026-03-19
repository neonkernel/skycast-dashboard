export default function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Current + stats row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass-card h-64" />
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card h-20" />
          ))}
        </div>
      </div>
      {/* Chart skeleton */}
      <div className="glass-card h-64" />
      {/* Daily skeleton */}
      <div className="glass-card h-72" />
    </div>
  );
}
