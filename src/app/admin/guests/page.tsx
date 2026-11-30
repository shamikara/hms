import { Suspense } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { getGuestPage } from "@/features/admin/actions/guests.actions";
import { GuestSearch } from "@/features/admin/components/GuestSearch";
import { Pagination } from "@/components/ui/Pagination";

export default async function GuestsPage({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const params = await searchParams;
  const q = params.q ?? "";
  const result = await getGuestPage({ page: Number(params.page) || 1, q });
  const data = result.success ? result.data : undefined;
  const guests = data?.rows ?? [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div>
        <h1 className="text-3xl font-serif text-stone-900 dark:text-white tracking-tight">Guest CRM</h1>
        <p className="text-stone-500 dark:text-stone-400 mt-2">Everyone who has booked or stayed, with their contact details and bookings.</p>
      </div>

      {!result.success && (
        <div className="bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl p-4 text-sm">{result.error}</div>
      )}

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50">
          <Suspense>
            <GuestSearch initial={q} />
          </Suspense>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-500 dark:text-stone-400">
            <thead className="bg-stone-50 dark:bg-stone-950 text-xs uppercase font-medium text-stone-500 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
              <tr>
                <th className="px-6 py-4">Guest Name</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Bookings</th>
                <th className="px-6 py-4">Latest Arrival</th>
                <th className="px-6 py-4">Added</th>
              </tr>
            </thead>
            <tbody>
              {guests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-stone-500">
                    {q ? "No guests match this search." : "No guest records yet."}
                  </td>
                </tr>
              ) : (
                guests.map((guest) => (
                  <tr key={guest.id} className="border-b border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-950/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-stone-900 dark:text-stone-100">{guest.name}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {guest.email}
                      {guest.phone && <p className="text-xs text-stone-400 mt-0.5">{guest.phone}</p>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {guest.bookings > 0 ? (
                        <Link
                          href={`/admin/bookings?q=${encodeURIComponent(guest.email)}`}
                          className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 hover:underline"
                        >
                          {guest.bookings} booking{guest.bookings === 1 ? "" : "s"} &rarr;
                        </Link>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-500 dark:bg-stone-800">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-mono">{guest.lastStay ?? "—"}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs">{format(new Date(guest.createdAt), "MMM d, yyyy")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data && (
          <Suspense>
            <Pagination page={data.page} pageSize={data.pageSize} total={data.total} noun="guests" />
          </Suspense>
        )}
      </div>
    </div>
  );
}
