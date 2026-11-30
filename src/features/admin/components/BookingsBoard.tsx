"use client";

import { showToast } from "@/components/ui/toast";
import { confirmAction } from "@/components/ui/confirm-dialog";
import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/components/ui/Pagination";
import Link from "next/link";
import {
  UserCheck,
  LogOut,
  Plus,
  Search,
  X,
  ShieldCheck,
  Clock,
  Ban,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import type { DeskPage, DeskStatus } from "@/features/admin/actions/reservations.actions";
import {
  cancelReservation,
  deleteReservation,
  checkInReservation,
  checkOutReservation,
  confirmReservation,
  createWalkInReservation,
} from "@/features/admin/actions/reservations.actions";
import { checkAvailability, type RoomAvailability } from "@/features/bookings/actions/booking.actions";

const FILTERS: Array<{ value: "ALL" | DeskStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CHECKED_IN", label: "In house" },
  { value: "CHECKED_OUT", label: "Departed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function isoToday(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return format(d, "yyyy-MM-dd");
}

export function BookingsBoard({
  data,
  query,
  status,
  propertyId,
  loadError,
  canDelete = false,
}: {
  /** One page, already filtered and searched on the server. */
  data: DeskPage | null;
  query: string;
  status: string;
  /** Managers only: permanently remove test or mistaken bookings. */
  canDelete?: boolean;
  /** Null when the install has no property yet; the walk-in form needs one. */
  propertyId: string | null;
  loadError?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchQuery, setSearchQuery] = useState(query);
  const statusFilter = (FILTERS.some((f) => f.value === status) ? status : "ALL") as "ALL" | DeskStatus;
  const reservations = data?.rows ?? [];

  /** Change filters in the address bar; any change goes back to page 1. */
  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "" || (k === "status" && v === "ALL")) next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Search as you type, after a short pause.
  useEffect(() => {
    if (searchQuery.trim() === query.trim()) return;
    const t = window.setTimeout(() => setParams({ q: searchQuery.trim() || null }), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);
  /** The row whose delete is waiting for a second click, if any. */
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  /**
   * Runs a server action, then pulls the page's data again.
   *
   * The actions revalidate the route, but this is a client component rendered
   * from a server one — without the refresh the table would keep showing the
   * state the row was in before the action ran.
   */
  const run = (action: () => Promise<{ success: boolean; error?: string }>, successMessage: string) => {
    setActionError(null);
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        showToast(successMessage);
        router.refresh();
      } else {
        setActionError(result.error ?? "That did not work. Please try again.");
      }
    });
  };

  const filtered = reservations;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif text-stone-900 dark:text-white tracking-tight">
            Guest Check-In &amp; Reservations
          </h1>
          <p className="text-stone-500 dark:text-stone-400 mt-1.5 text-sm">
            Confirm requests from the website, record arrivals and departures.
          </p>
        </div>

        <button
          onClick={() => setIsWalkInOpen(true)}
          disabled={!propertyId}
          className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-mono uppercase tracking-wider rounded-xl shadow-lg transition-colors flex items-center justify-center space-x-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Walk-In Check In</span>
        </button>
      </div>

      {(loadError || actionError) && (
        <div className="bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl p-4 text-sm flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{loadError ?? actionError}</span>
        </div>
      )}

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by guest name, email, phone or reference..."
            className="w-full pl-10 pr-4 py-2 border border-stone-200 dark:border-stone-800 rounded-xl bg-stone-50/50 dark:bg-stone-950/50 text-sm outline-none focus:ring-2 focus:ring-emerald-600/50 text-stone-900 dark:text-stone-100"
          />
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setParams({ status: filter.value })}
              className={`px-3 py-2 rounded-xl border font-mono text-[11px] uppercase transition-colors ${
                statusFilter === filter.value
                  ? "bg-emerald-950 text-emerald-400 border-emerald-800 font-semibold"
                  : "bg-stone-50 dark:bg-stone-950 text-stone-500 border-stone-200 dark:border-stone-800 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              {filter.label}
              {data && <span className="ml-1.5 opacity-70">{data.counts[filter.value]}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-500 dark:text-stone-400">
            <thead className="bg-stone-50 dark:bg-stone-950 text-xs uppercase font-mono text-stone-500 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
              <tr>
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Guest</th>
                <th className="px-6 py-4">Room</th>
                <th className="px-6 py-4">Dates</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                    {data && data.counts.ALL === 0 && !query
                      ? "No reservations yet. Bookings taken on the website appear here."
                      : "No reservations match this search or filter."}
                  </td>
                </tr>
              ) : (
                filtered.map((res) => (
                  <tr key={res.id} className="hover:bg-stone-50 dark:hover:bg-stone-950/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-semibold whitespace-nowrap">
                      <Link
                        href={`/admin/bookings/${res.id}`}
                        className="text-stone-900 dark:text-stone-100 hover:text-emerald-500 transition-colors underline-offset-4 hover:underline"
                      >
                        {res.reference}
                      </Link>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-stone-900 dark:text-stone-100">{res.guestName}</p>
                      <p className="text-xs text-stone-400 mt-0.5">{res.email}</p>
                      {res.phone && <p className="text-[11px] text-stone-500 font-mono mt-0.5">{res.phone}</p>}
                    </td>

                    <td className="px-6 py-4">
                      {res.roomTypeNames.length === 0 ? (
                        <span className="text-xs text-stone-500 italic">No room assigned</span>
                      ) : (
                        <>
                          <p className="font-medium text-stone-800 dark:text-stone-200 text-xs">
                            {res.roomTypeNames.join(", ")}
                          </p>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded font-mono text-[10px]">
                            {res.roomNumbers.join(", ")}
                          </span>
                        </>
                      )}
                      {res.safari && (
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1">Safari: {res.safari}</p>
                      )}
                      {res.estimatedTotal !== null && (
                        <p className="text-[11px] text-stone-500 mt-1">
                          Est.{" "}
                          {new Intl.NumberFormat(undefined, {
                            style: "currency",
                            currency: res.currencyCode,
                            maximumFractionDigits: 0,
                          }).format(res.estimatedTotal)}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs font-mono">
                      <div>In: {res.checkInDate}</div>
                      <div className="text-stone-400">Out: {res.checkOutDate}</div>
                      <div className="text-stone-500 mt-0.5">
                        {res.nights} night{res.nights === 1 ? "" : "s"}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={res.status} />
                      {res.awaitingPayment && (
                        <span className="block mt-1 text-[10px] font-semibold text-amber-600" title="The guest is on the card payment page. Don't confirm by hand; it confirms itself when paid, or frees the room after 30 minutes.">
                          Paying online…
                        </span>
                      )}
                      {res.paidOnline > 0 && (
                        <span className="block mt-1 text-[10px] font-semibold text-emerald-600">
                          Paid online{" "}
                          {new Intl.NumberFormat(undefined, { style: "currency", currency: res.currencyCode, maximumFractionDigits: 0 }).format(res.paidOnline)}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end gap-2">
                        {res.status === "PENDING" && (
                          <button
                            onClick={() => run(() => confirmReservation(res.id), `Confirmed ${res.guestName}.`)}
                            disabled={isPending}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold font-mono uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-1.5"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Confirm</span>
                          </button>
                        )}

                        {(res.status === "PENDING" || res.status === "CONFIRMED") && (
                          <button
                            onClick={() => run(() => checkInReservation(res.id), `Checked in ${res.guestName}.`)}
                            disabled={isPending}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold font-mono uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-1.5"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Check In</span>
                          </button>
                        )}

                        {res.status === "CHECKED_IN" && (
                          <button
                            onClick={() => run(() => checkOutReservation(res.id), `Checked out ${res.guestName}.`)}
                            disabled={isPending}
                            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 text-stone-200 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                          >
                            <LogOut className="w-3.5 h-3.5 text-amber-400" />
                            <span>Check Out</span>
                          </button>
                        )}

                        {(res.status === "PENDING" || res.status === "CONFIRMED") && (
                          <button
                            onClick={async () => {
                              const ok = await confirmAction({
                                title: `Cancel ${res.guestName}'s booking?`,
                                message: "The room is released for other guests, and the guest is emailed that the booking is cancelled. If they paid online, refund them from the booking first.",
                                confirmLabel: "Cancel booking",
                                cancelLabel: "Keep booking",
                              });
                              if (ok) run(() => cancelReservation(res.id), `Cancelled ${res.guestName}.`);
                            }}
                            disabled={isPending}
                            className="px-3 py-1.5 border border-stone-200 dark:border-stone-800 hover:border-red-500/50 hover:text-red-500 disabled:opacity-50 text-stone-500 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors"
                          >
                            Cancel
                          </button>
                        )}

                        {res.status === "CHECKED_OUT" && (
                          <span className="text-xs font-mono text-stone-400 italic">Departed</span>
                        )}

                        {canDelete &&
                          (res.status === "PENDING" || res.status === "CANCELLED" || res.status === "NO_SHOW") &&
                          (confirmDeleteId === res.id ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 pl-2.5 pr-1 py-1 ring-1 ring-red-500/30">
                              <span className="text-xs font-medium text-red-600 dark:text-red-400">Delete for good?</span>
                              <button
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  run(() => deleteReservation(res.id), `Deleted ${res.reference} (${res.guestName}).`);
                                }}
                                disabled={isPending}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-md text-xs font-semibold"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 rounded-md text-xs font-medium"
                              >
                                Keep
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(res.id)}
                              disabled={isPending}
                              aria-label={`Delete booking ${res.reference} for ${res.guestName}`}
                              title="Delete permanently (test or mistaken bookings)"
                              className="p-1.5 border border-stone-200 dark:border-stone-800 hover:border-red-500/50 hover:text-red-500 disabled:opacity-50 text-stone-400 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} noun="bookings" />}
      </div>

      {isWalkInOpen && propertyId && (
        <WalkInModal
          propertyId={propertyId}
          onClose={() => setIsWalkInOpen(false)}
          onDone={(message) => {
            setIsWalkInOpen(false);
            showToast(message);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function WalkInModal({
  propertyId,
  onClose,
  onDone,
}: {
  propertyId: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    roomTypeId: "",
    checkInDate: isoToday(),
    checkOutDate: isoToday(1),
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /**
   * Availability, tagged with the dates it was fetched for.
   *
   * Keeping the key alongside the result means "the dates moved and we have
   * not heard back yet" is derived rather than stored, so the effect never
   * has to reset state on its way in.
   */
  const [availability, setAvailability] = useState<{
    key: string;
    rooms: RoomAvailability[];
    error: string | null;
  } | null>(null);

  const dateKey = `${form.checkInDate}:${form.checkOutDate}`;

  // Re-check whenever the dates move: the list of rooms that are actually free
  // is the whole point, and a stale list would let the desk promise a room
  // that is already taken.
  useEffect(() => {
    let cancelled = false;
    const [checkIn, checkOut] = dateKey.split(":");

    checkAvailability(propertyId, new Date(checkIn), new Date(checkOut))
      .then((result) => {
        if (cancelled) return;
        setAvailability({
          key: dateKey,
          rooms: result.success && result.data ? result.data : [],
          error: result.success ? null : (result.error ?? "Could not check availability."),
        });
      })
      .catch(() => {
        if (cancelled) return;
        setAvailability({ key: dateKey, rooms: [], error: "Could not check availability." });
      });

    return () => {
      cancelled = true;
    };
  }, [propertyId, dateKey]);

  // Null while the dates and the last answer disagree, i.e. still loading.
  const current = availability?.key === dateKey ? availability : null;
  const bookable = current?.rooms.filter((r) => r.availableCount > 0) ?? [];

  // The chosen room has to be one that is still free; otherwise fall back to
  // the first that is, so the select never shows a room nobody can have.
  const selectedRoomTypeId = bookable.some((r) => r.roomType.id === form.roomTypeId)
    ? form.roomTypeId
    : (bookable[0]?.roomType.id ?? "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedRoomTypeId) {
      setError("Choose a room that is free for these dates.");
      return;
    }

    setSaving(true);
    const result = await createWalkInReservation({ ...form, roomTypeId: selectedRoomTypeId });
    setSaving(false);

    if (result.success) {
      onDone(`Checked in ${form.firstName} ${form.lastName}.`);
    } else {
      setError(result.error ?? "Could not create the booking.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-6 text-stone-100 animate-in fade-in zoom-in-95 duration-200 my-auto"
      >
        <div className="flex justify-between items-center pb-4 border-b border-stone-800">
          <div className="flex items-center space-x-2">
            <Plus className="w-5 h-5 text-emerald-400" />
            <h3 className="font-serif font-semibold text-lg">Walk-In Check In</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {(error || current?.error) && (
          <div className="bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl p-3 text-sm">
            {error ?? current?.error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <Field label="First Name *">
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Last Name *">
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Email Address *">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Phone">
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+94 77 123 4567"
              className={inputClass}
            />
          </Field>

          <Field label="Check In">
            <input
              type="date"
              required
              value={form.checkInDate}
              onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Check Out">
            <input
              type="date"
              required
              value={form.checkOutDate}
              onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })}
              className={inputClass}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Room">
              {current === null ? (
                <p className="text-xs text-stone-400 py-2.5">Checking what is free…</p>
              ) : bookable.length === 0 ? (
                <p className="text-xs text-amber-400 py-2.5">
                  Nothing is free for these dates. Try different dates.
                </p>
              ) : (
                <select
                  value={selectedRoomTypeId}
                  onChange={(e) => setForm({ ...form, roomTypeId: e.target.value })}
                  className={inputClass}
                >
                  {bookable.map((room) => (
                    <option key={room.roomType.id} value={room.roomType.id}>
                      {room.roomType.name} — {room.availableCount} free
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || bookable.length === 0}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold font-mono uppercase tracking-wider transition-colors shadow-lg flex items-center space-x-2"
          >
            <UserCheck className="w-4 h-4" />
            <span>{saving ? "Saving…" : "Complete Check-In"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

const inputClass =
  "w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-white text-sm outline-none focus:ring-2 focus:ring-emerald-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-mono uppercase text-stone-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: DeskStatus }) {
  const styles: Record<DeskStatus, { className: string; icon: React.ReactNode; label: string }> = {
    PENDING: {
      className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-800/40",
      icon: <Clock className="w-3 h-3" />,
      label: "PENDING",
    },
    CONFIRMED: {
      className: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400 border border-blue-800/40",
      icon: <ShieldCheck className="w-3 h-3" />,
      label: "CONFIRMED",
    },
    CHECKED_IN: {
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-800/40",
      icon: <UserCheck className="w-3 h-3" />,
      label: "IN HOUSE",
    },
    CHECKED_OUT: {
      className: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-400",
      icon: <LogOut className="w-3 h-3" />,
      label: "DEPARTED",
    },
    CANCELLED: {
      className: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400",
      icon: <Ban className="w-3 h-3" />,
      label: "CANCELLED",
    },
    NO_SHOW: {
      className: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400",
      icon: <Ban className="w-3 h-3" />,
      label: "NO SHOW",
    },
  };

  const style = styles[status];
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold flex items-center space-x-1 w-fit ${style.className}`}
    >
      {style.icon}
      <span>{style.label}</span>
    </span>
  );
}
