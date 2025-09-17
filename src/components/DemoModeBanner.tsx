import { Info } from 'lucide-react';

export default function DemoModeBanner() {
  return (
    <div className="flex items-start gap-3 glass-card p-4 border-amber-500/30 bg-amber-500/10">
      <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
      <div className="text-sm">
        <span className="font-medium text-amber-300">Demo mode</span>
        <span className="text-amber-300/70 ml-1">
          — showing sample data for New York. To use live weather, set{' '}
          <code className="bg-amber-500/20 px-1 rounded text-amber-200">OPENWEATHER_API_KEY</code>{' '}
          in your environment.
        </span>
      </div>
    </div>
  );
}

