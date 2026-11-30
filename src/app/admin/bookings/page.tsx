import { Suspense } from "react";
import { getDeskReservationPage } from "@/features/admin/actions/reservations.actions";
import { getAdminActor, resolveDefaultPropertyId } from "@/features/admin/lib/requireAdminSession";
import { BookingsBoard } from "@/features/admin/components/BookingsBoard";

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [result, propertyId, actor] = await Promise.all([
    getDeskReservationPage({ page: Number(params.page) || 1, status: params.status, q: params.q }),
    resolveDefaultPropertyId(),
    getAdminActor(),
  ]);

  // An empty table is the honest rendering of "no bookings yet"; the error is
  // shown alongside it rather than replaced by sample rows.
  return (
    <Suspense>
      <BookingsBoard
        data={result.success && result.data ? result.data : null}
        query={params.q ?? ""}
        status={params.status ?? "ALL"}
        propertyId={propertyId}
        loadError={result.success ? undefined : result.error}
        canDelete={actor?.permissions.includes("reservations:delete") ?? false}
      />
    </Suspense>
  );
}
