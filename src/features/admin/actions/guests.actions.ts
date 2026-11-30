"use server";

import { Prisma } from "@prisma/client";
import prisma from "@/core/db/prisma";
import { requireAdminPermission } from "@/features/admin/lib/requireAdminSession";

const GUEST_PAGE_SIZE = 25;

export interface GuestRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  bookings: number;
  /** ISO date of their latest arrival, or null with no bookings. */
  lastStay: string | null;
  createdAt: string;
}

export interface GuestPage {
  rows: GuestRow[];
  total: number;
  page: number;
  pageSize: number;
}

/** One page of guests, newest first, searched by name, email or phone. */
export async function getGuestPage(input: { page?: number; q?: string }): Promise<{ success: boolean; data?: GuestPage; error?: string }> {
  const guard = await requireAdminPermission("guests:view");
  if (!guard.ok) return guard.failure;

  try {
    const needle = (input.q ?? "").trim().slice(0, 80);
    const ci = (v: string) => ({ contains: v, mode: "insensitive" as const });
    const where: Prisma.GuestProfileWhereInput = {
      deletedAt: null,
      ...(needle
        ? {
            OR: [
              { email: ci(needle) },
              { phone: { contains: needle.replace(/[^\d+]/g, "") || needle } },
              { AND: needle.split(/\s+/).map((w) => ({ OR: [{ firstName: ci(w) }, { lastName: ci(w) }] })) },
            ],
          }
        : {}),
    };

    const total = await prisma.guestProfile.count({ where });
    const pages = Math.max(1, Math.ceil(total / GUEST_PAGE_SIZE));
    const page = Math.min(pages, Math.max(1, Math.floor(Number(input.page) || 1)));

    const guests = await prisma.guestProfile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * GUEST_PAGE_SIZE,
      take: GUEST_PAGE_SIZE,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { reservations: true } },
        reservations: { orderBy: { checkInDate: "desc" }, take: 1, select: { checkInDate: true } },
      },
    });

    return {
      success: true,
      data: {
        rows: guests.map((g) => ({
          id: g.id,
          name: `${g.firstName} ${g.lastName}`.trim(),
          email: g.email,
          phone: g.phone,
          bookings: g._count.reservations,
          lastStay: g.reservations[0]?.checkInDate.toISOString().slice(0, 10) ?? null,
          createdAt: g.createdAt.toISOString(),
        })),
        total,
        page,
        pageSize: GUEST_PAGE_SIZE,
      },
    };
  } catch (error) {
    console.error("getGuestPage failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "Could not load the guest list." };
  }
}
