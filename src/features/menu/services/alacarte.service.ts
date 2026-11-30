import { unstable_cache } from "next/cache";
import prisma from "@/core/db/prisma";
import { SiteRepository } from "@/features/site/repositories/site.repository";
import { ALA_CARTE_CATEGORIES, type AlaCarteItemValues, type MealVisibility } from "../validations/menu.schema";
import { MEALS_KEY, MENU_TAG, TODAY_KEY, readMealVisibility, readTodayShown } from "./menu.service";

export const ALA_CARTE_KEY = "menu.alaCarte";

export interface AlaCarteRow {
  id: string;
  category: string;
  name: string;
  description: string | null;
  price: number;
  vegetarian: boolean;
  spicy: boolean;
  available: boolean;
  sortOrder: number;
}

export interface MenuSettings {
  /** Show the Today's Menu section at all. */
  today: boolean;
  meals: MealVisibility;
  /** Show the a la carte menu on the Food page. */
  alaCarte: boolean;
}

export interface PublicAlaCarte {
  currency: string;
  sections: { category: string; items: Omit<AlaCarteRow, "id" | "category" | "available" | "sortOrder">[] }[];
}

/** Suggested sections first in menu order, then anything custom A–Z. */
export function categoryRank(category: string): number {
  const i = ALA_CARTE_CATEGORIES.findIndex((c) => c.toLowerCase() === category.toLowerCase());
  return i === -1 ? 1000 : i;
}
export function sortCategories(a: string, b: string): number {
  return categoryRank(a) - categoryRank(b) || a.localeCompare(b);
}

const toRow = (r: {
  id: string;
  category: string;
  name: string;
  description: string | null;
  price: { toString(): string };
  vegetarian: boolean;
  spicy: boolean;
  available: boolean;
  sortOrder: number;
}): AlaCarteRow => ({
  id: r.id,
  category: r.category,
  name: r.name,
  description: r.description,
  price: Number(r.price.toString()),
  vegetarian: r.vegetarian,
  spicy: r.spicy,
  available: r.available,
  sortOrder: r.sortOrder,
});

export const AlaCarteService = {
  async settings(propertyId: string): Promise<MenuSettings> {
    const [today, meals, s] = await Promise.all([
      readTodayShown(propertyId),
      readMealVisibility(propertyId),
      SiteRepository.readSettings(propertyId, [ALA_CARTE_KEY]),
    ]);
    const alaCarte = s.get(ALA_CARTE_KEY);
    return { today, meals, alaCarte: typeof alaCarte === "boolean" ? alaCarte : true };
  },

  async saveMeals(propertyId: string, meals: MealVisibility) {
    await SiteRepository.writeSetting(propertyId, MEALS_KEY, meals);
  },

  async saveTodayShown(propertyId: string, shown: boolean) {
    await SiteRepository.writeSetting(propertyId, TODAY_KEY, shown);
  },

  async saveAlaCarteShown(propertyId: string, shown: boolean) {
    await SiteRepository.writeSetting(propertyId, ALA_CARTE_KEY, shown);
  },

  async list(propertyId: string): Promise<AlaCarteRow[]> {
    const rows = await prisma.alaCarteItem.findMany({
      where: { propertyId, archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return rows.map(toRow).sort((a, b) => sortCategories(a.category, b.category) || a.sortOrder - b.sortOrder);
  },

  async create(propertyId: string, v: AlaCarteItemValues): Promise<AlaCarteRow> {
    const last = await prisma.alaCarteItem.aggregate({
      where: { propertyId, category: v.category, archivedAt: null },
      _max: { sortOrder: true },
    });
    const row = await prisma.alaCarteItem.create({
      data: { propertyId, ...v, description: v.description ?? null, sortOrder: (last._max.sortOrder ?? 0) + 10 },
    });
    return toRow(row);
  },

  async update(propertyId: string, id: string, v: AlaCarteItemValues): Promise<boolean> {
    const r = await prisma.alaCarteItem.updateMany({
      where: { id, propertyId, archivedAt: null },
      data: { ...v, description: v.description ?? null },
    });
    return r.count === 1;
  },

  async setAvailable(propertyId: string, id: string, available: boolean): Promise<boolean> {
    const r = await prisma.alaCarteItem.updateMany({ where: { id, propertyId, archivedAt: null }, data: { available } });
    return r.count === 1;
  },

  /** Swap with the neighbour above or below in the same section. */
  async move(propertyId: string, id: string, dir: -1 | 1): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const item = await tx.alaCarteItem.findFirst({ where: { id, propertyId, archivedAt: null } });
      if (!item) return false;
      const siblings = await tx.alaCarteItem.findMany({
        where: { propertyId, category: item.category, archivedAt: null },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true },
      });
      const i = siblings.findIndex((s) => s.id === id);
      const j = i + dir;
      if (j < 0 || j >= siblings.length) return true;
      [siblings[i], siblings[j]] = [siblings[j], siblings[i]];
      // Renumber the section so ties from older rows can't stall a move.
      for (const [k, s] of siblings.entries()) {
        await tx.alaCarteItem.update({ where: { id: s.id }, data: { sortOrder: (k + 1) * 10 } });
      }
      return true;
    });
  },

  async archive(propertyId: string, id: string): Promise<boolean> {
    const r = await prisma.alaCarteItem.updateMany({
      where: { id, propertyId, archivedAt: null },
      data: { archivedAt: new Date() },
    });
    return r.count === 1;
  },

  async loadPublic(): Promise<PublicAlaCarte | null> {
    const property = await prisma.property.findFirst({
      where: { deletedAt: null },
      select: { id: true, baseCurrency: true },
      orderBy: { createdAt: "asc" },
    });
    if (!property) return null;
    const settings = await AlaCarteService.settings(property.id);
    if (!settings.alaCarte) return null;
    const rows = (await AlaCarteService.list(property.id)).filter((r) => r.available);
    if (!rows.length) return null;
    const cats = [...new Set(rows.map((r) => r.category))].sort(sortCategories);
    return {
      currency: property.baseCurrency || "LKR",
      sections: cats.map((category) => ({
        category,
        items: rows
          .filter((r) => r.category === category)
          .map(({ name, description, price, vegetarian, spicy }) => ({ name, description, price, vegetarian, spicy })),
      })),
    };
  },
};

const cachedAlaCarte = unstable_cache(() => AlaCarteService.loadPublic(), ["a-la-carte-v1"], {
  tags: [MENU_TAG],
  revalidate: 3600,
});

/** For the Food page. Cached, cleared on every admin save; never throws. */
export async function getPublicAlaCarte(): Promise<PublicAlaCarte | null> {
  try {
    return await cachedAlaCarte();
  } catch (error) {
    console.error("getPublicAlaCarte failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
