export function AssetCardSkeleton({ isHero = false }: { isHero?: boolean }) {
  const padding = isHero ? 'p-8' : 'p-6';
  const titleHeight = isHero ? 'h-9' : 'h-7';
  const priceHeight = isHero ? 'h-16' : 'h-8';
  
  return (
    <div className={`relative rounded-2xl border overflow-hidden bg-neutral-950/90 ${padding} border-neutral-800 animate-pulse`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`${titleHeight} bg-neutral-800 rounded w-1/3`} />
        <div className="h-6 bg-neutral-800 rounded w-20" />
      </div>
      
      <div className="mb-6">
        <div className={`${priceHeight} bg-neutral-800 rounded w-1/2 mb-2`} />
        <div className="h-4 bg-neutral-800 rounded w-2/3 mb-1" />
        <div className="h-3 bg-neutral-800 rounded w-1/4" />
      </div>
      
      {isHero && (
        <div className="mt-6">
          <div className="h-8 bg-neutral-800 rounded w-3/4" />
        </div>
      )}
    </div>
  );
}

