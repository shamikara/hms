import { SkeletonScreen, SkeletonHeader, SkeletonStats, SkeletonChart, Skeleton } from "@/components/ui/Skeleton";

/** Three figures, then the revenue chart beside the recent bookings. */
export default function Loading() {
  return (
    <SkeletonScreen>
      <SkeletonHeader />
      <SkeletonStats count={3} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <SkeletonChart />
        <div className="h-96 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-6">
          <Skeleton className="h-5 w-40" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonScreen>
  );
}
