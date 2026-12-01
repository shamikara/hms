import { SkeletonScreen, SkeletonHeader, SkeletonTable } from "@/components/ui/Skeleton";

/** Title, the search box, then the guest list. */
export default function Loading() {
  return (
    <SkeletonScreen>
      <SkeletonHeader />
      <SkeletonTable rows={10} cols={5} toolbar />
    </SkeletonScreen>
  );
}
