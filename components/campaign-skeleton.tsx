export function CampaignSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="glass overflow-hidden rounded-3xl">
          <div className="skeleton h-40" />
          <div className="space-y-4 p-6">
            <div className="skeleton h-5 w-3/4 rounded-lg" />
            <div className="skeleton h-3 w-1/2 rounded-full" />
            <div className="pt-4">
              <div className="skeleton h-3 w-full rounded-full" />
              <div className="skeleton mt-3 h-2 w-full rounded-full" />
            </div>
            <div className="flex justify-between border-t border-subtle pt-5">
              <div className="skeleton h-3 w-20 rounded-full" />
              <div className="skeleton h-8 w-24 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
