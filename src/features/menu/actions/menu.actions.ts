"use server";

import { z } from "zod";
import { revalidatePath, updateTag } from "next/cache";
import { NO_PROPERTY, requireAdminPermission, resolveDefaultPropertyId } from "@/features/admin/lib/requireAdminSession";
import { MENU_TAG, MenuService, colomboToday, shiftDay, type DishRow, type MenuDay } from "../services/menu.service";
import { AlaCarteItemSchema, DaySchema, DishSchema, MealVisibilitySchema, SetMenuSchema } from "../validations/menu.schema";
import { AlaCarteService, type AlaCarteRow, type MenuSettings } from "../services/alacarte.service";
import { MediaService } from "@/features/media/services/media.service";

type Result<T = undefined> = { success: boolean; data?: T; error?: string };

const firstIssue = (error: z.ZodError) => error.issues?.[0]?.message ?? "Please check the details and try again.";

function refreshMenu() {
  updateTag(MENU_TAG);
  revalidatePath("/dining");
  revalidatePath("/admin/menu");
}

export interface MenuBoardData {
  dishes: DishRow[];
  day: MenuDay;
  previous: MenuDay;
  today: string;
  currency: string;
  settings: MenuSettings;
  alaCarte: AlaCarteRow[];
}

export async function loadMenuBoard(day?: string): Promise<Result<MenuBoardData>> {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return guard.failure;
  const today = colomboToday();
  const parsedDay = DaySchema.safeParse(day);
  const date = parsedDay.success ? parsedDay.data : today;
  try {
    const propertyId = await resolveDefaultPropertyId();
    if (!propertyId) return { success: false, error: NO_PROPERTY };
    const [dishes, current, previous, currency, settings, alaCarte] = await Promise.all([
      MenuService.listDishes(propertyId),
      MenuService.getDay(propertyId, date),
      MenuService.getDay(propertyId, shiftDay(date, -1)),
      MenuService.currency(propertyId),
      AlaCarteService.settings(propertyId),
      AlaCarteService.list(propertyId),
    ]);
    return { success: true, data: { dishes, day: current, previous, today, currency, settings, alaCarte } };
  } catch (error) {
    console.error("loadMenuBoard failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The menu could not be loaded. Please try again." };
  }
}

export async function saveDayMenu(input: unknown): Promise<Result<{ count: number }>> {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return guard.failure;
  const parsed = SetMenuSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstIssue(parsed.error) };
  try {
    const propertyId = await resolveDefaultPropertyId();
    if (!propertyId) return { success: false, error: NO_PROPERTY };
    const count = await MenuService.setDay(propertyId, parsed.data);
    refreshMenu();
    return { success: true, data: { count } };
  } catch (error) {
    console.error("saveDayMenu failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The menu did not save. Please try again." };
  }
}

export async function createDish(input: unknown): Promise<Result<DishRow>> {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return guard.failure;
  const parsed = DishSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstIssue(parsed.error) };
  if (parsed.data.imageUrl && !MediaService.isAllowedPhoto(parsed.data.imageUrl)) {
    return { success: false, error: "Pick the photo from the library." };
  }
  try {
    const propertyId = await resolveDefaultPropertyId();
    if (!propertyId) return { success: false, error: NO_PROPERTY };
    const dish = await MenuService.createDish(propertyId, parsed.data);
    revalidatePath("/admin/menu");
    return { success: true, data: dish };
  } catch (error) {
    console.error("createDish failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The dish did not save. Please try again." };
  }
}

export async function updateDish(id: string, input: unknown): Promise<Result> {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return guard.failure;
  const parsed = DishSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstIssue(parsed.error) };
  if (parsed.data.imageUrl && !MediaService.isAllowedPhoto(parsed.data.imageUrl)) {
    return { success: false, error: "Pick the photo from the library." };
  }
  if (!z.string().min(1).max(64).safeParse(id).success) return { success: false, error: "That dish was not found." };
  try {
    const propertyId = await resolveDefaultPropertyId();
    if (!propertyId) return { success: false, error: NO_PROPERTY };
    const ok = await MenuService.updateDish(propertyId, id, parsed.data);
    if (!ok) return { success: false, error: "That dish was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("updateDish failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The dish did not save. Please try again." };
  }
}

export async function archiveDish(id: string): Promise<Result> {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return guard.failure;
  if (!z.string().min(1).max(64).safeParse(id).success) return { success: false, error: "That dish was not found." };
  try {
    const propertyId = await resolveDefaultPropertyId();
    if (!propertyId) return { success: false, error: NO_PROPERTY };
    const ok = await MenuService.archiveDish(propertyId, id, colomboToday());
    if (!ok) return { success: false, error: "That dish was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("archiveDish failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not work. Please try again." };
  }
}

/* ------------------------------------------------ visibility switches */

async function guarded() {
  const guard = await requireAdminPermission("menu:manage");
  if (!guard.ok) return { ok: false as const, failure: guard.failure };
  const propertyId = await resolveDefaultPropertyId();
  if (!propertyId) return { ok: false as const, failure: { success: false, error: NO_PROPERTY } };
  return { ok: true as const, propertyId };
}

const IdSchema = z.string().min(1).max(64);

/** Turn breakfast / lunch / dinner / drinks on or off on the website. */
export async function saveMealVisibility(input: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  const parsed = MealVisibilitySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Those switches could not be read." };
  try {
    await AlaCarteService.saveMeals(ctx.propertyId, parsed.data);
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("saveMealVisibility failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not save. Please try again." };
  }
}

/** Show or hide the whole Today's Menu section on the Food page. */
export async function saveTodayShown(shown: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (typeof shown !== "boolean") return { success: false, error: "That switch could not be read." };
  try {
    await AlaCarteService.saveTodayShown(ctx.propertyId, shown);
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("saveTodayShown failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not save. Please try again." };
  }
}

export async function saveAlaCarteShown(shown: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (typeof shown !== "boolean") return { success: false, error: "That switch could not be read." };
  try {
    await AlaCarteService.saveAlaCarteShown(ctx.propertyId, shown);
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("saveAlaCarteShown failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not save. Please try again." };
  }
}

/* ---------------------------------------------------------- a la carte */

export async function createAlaCarteItem(input: unknown): Promise<Result<AlaCarteRow>> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  const parsed = AlaCarteItemSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstIssue(parsed.error) };
  try {
    const row = await AlaCarteService.create(ctx.propertyId, parsed.data);
    refreshMenu();
    return { success: true, data: row };
  } catch (error) {
    console.error("createAlaCarteItem failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The item did not save. Please try again." };
  }
}

export async function updateAlaCarteItem(id: string, input: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (!IdSchema.safeParse(id).success) return { success: false, error: "That item was not found." };
  const parsed = AlaCarteItemSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstIssue(parsed.error) };
  try {
    if (!(await AlaCarteService.update(ctx.propertyId, id, parsed.data))) return { success: false, error: "That item was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("updateAlaCarteItem failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "The item did not save. Please try again." };
  }
}

export async function setAlaCarteAvailable(id: string, available: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (!IdSchema.safeParse(id).success || typeof available !== "boolean") return { success: false, error: "That item was not found." };
  try {
    if (!(await AlaCarteService.setAvailable(ctx.propertyId, id, available))) return { success: false, error: "That item was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("setAlaCarteAvailable failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not save. Please try again." };
  }
}

export async function moveAlaCarteItem(id: string, dir: unknown): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (!IdSchema.safeParse(id).success || (dir !== -1 && dir !== 1)) return { success: false, error: "That item was not found." };
  try {
    if (!(await AlaCarteService.move(ctx.propertyId, id, dir))) return { success: false, error: "That item was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("moveAlaCarteItem failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not work. Please try again." };
  }
}

export async function archiveAlaCarteItem(id: string): Promise<Result> {
  const ctx = await guarded();
  if (!ctx.ok) return ctx.failure;
  if (!IdSchema.safeParse(id).success) return { success: false, error: "That item was not found." };
  try {
    if (!(await AlaCarteService.archive(ctx.propertyId, id))) return { success: false, error: "That item was not found." };
    refreshMenu();
    return { success: true };
  } catch (error) {
    console.error("archiveAlaCarteItem failed:", error instanceof Error ? error.message : error);
    return { success: false, error: "That did not work. Please try again." };
  }
}
