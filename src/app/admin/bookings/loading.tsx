import { SkeletonScreen, SkeletonHeader, SkeletonTable } from "@/components/ui/Skeleton";

/** Title, the six status tabs with their counts, then 25 rows of bookings. */
export default function Loading() {
  return (
    <SkeletonScreen>
      <SkeletonHeader />
      <SkeletonTable rows={10} cols={6} toolbar chips={6} />
    </SkeletonScreen>
  );
}
