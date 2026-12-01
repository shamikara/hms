import { SkeletonScreen, SkeletonHeader, SkeletonStats, SkeletonChart, SkeletonTable } from "@/components/ui/Skeleton";

/** The money tiles, the twelve-month chart, then the recent folios. */
export default function Loading() {
  return (
    <SkeletonScreen>
      <SkeletonHeader />
      <SkeletonStats count={3} />
      <SkeletonChart />
      <SkeletonTable rows={6} cols={5} />
    </SkeletonScreen>
  );
}
