import { SkeletonScreen, SkeletonHeader, SkeletonTable } from "@/components/ui/Skeleton";

/**
 * The fallback for any admin page without a loading file of its own. Most of
 * them are a title over a list, so that is what this draws.
 */
export default function Loading() {
  return (
    <SkeletonScreen>
      <SkeletonHeader />
      <SkeletonTable rows={8} cols={5} />
    </SkeletonScreen>
  );
}
