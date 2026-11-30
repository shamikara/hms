import { z } from "zod";
import { MealPeriod } from "@prisma/client";

export const MEALS: { value: MealPeriod; label: string; hint: string }[] = [
  { value: "BREAKFAST", label: "Breakfast", hint: "7:30am – 10:00am" },
  { value: "LUNCH", label: "Lunch", hint: "Cooked to order" },
  { value: "DINNER", label: "Dinner", hint: "Cooked to order" },
  { value: "DESSERT", label: "Dessert", hint: "After lunch or dinner" },
  { value: "ALL_DAY", label: "Drinks & all day", hint: "Any time" },
];

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const DishSchema = z.object({
  name: z.string().trim().min(2, "Give the dish a name.").max(80, "Keep the name under 80 characters."),
  description: optionalText(200),
  meal: z.nativeEnum(MealPeriod, { message: "Pick a meal." }),
  /** Blank means no price shown (part of the board, or ask). */
  price: z
    .union([z.literal(""), z.coerce.number().min(0, "Price cannot be negative.").max(1_000_000, "That price looks wrong.")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  vegetarian: z.boolean().default(false),
  spicy: z.boolean().default(false),
  /** A photo from the library; blank for none. Checked against the library on save. */
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v ? v : null)),
});
export type DishValues = z.infer<typeof DishSchema>;

/** A calendar day, "YYYY-MM-DD". */
export const DaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date.")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Pick a valid date.");

export const SetMenuSchema = z.object({
  date: DaySchema,
  /** Every dish on the menu that day; anything not listed comes off. */
  items: z
    .array(z.object({ dishId: z.string().min(1).max(64), soldOut: z.boolean().default(false) }))
    .max(200),
});
export type SetMenuValues = z.infer<typeof SetMenuSchema>;

/* ---------------------------------------------------- meal visibility */

/** Which meals of Today's Menu show on the website. Missing = shown. */
export const MealVisibilitySchema = z.object({
  BREAKFAST: z.boolean(),
  LUNCH: z.boolean(),
  DINNER: z.boolean(),
  DESSERT: z.boolean(),
  ALL_DAY: z.boolean(),
});
export type MealVisibility = z.infer<typeof MealVisibilitySchema>;
export const ALL_MEALS_ON: MealVisibility = { BREAKFAST: true, LUNCH: true, DINNER: true, DESSERT: true, ALL_DAY: true };

/* ---------------------------------------------------------- a la carte */

/** Suggested sections, in the order a menu reads. Staff can type their own. */
export const ALA_CARTE_CATEGORIES = [
  "Starters & Soups",
  "Salads",
  "Rice & Curry",
  "Fried Rice & Noodles",
  "Kottu",
  "Mains & Grills",
  "Sandwiches & Snacks",
  "Desserts",
  "Hot Drinks",
  "Fresh Juices",
  "Soft Drinks",
];

export const AlaCarteItemSchema = z.object({
  category: z.string().trim().min(2, "Pick or type a section, e.g. Rice & Curry.").max(40, "Keep the section name under 40 characters."),
  name: z.string().trim().min(2, "Give the item a name.").max(80, "Keep the name under 80 characters."),
  description: optionalText(200),
  price: z.coerce
    .number({ message: "Enter a price." })
    .min(0, "Price cannot be negative.")
    .max(1_000_000, "That price looks wrong."),
  vegetarian: z.boolean().default(false),
  spicy: z.boolean().default(false),
  available: z.boolean().default(true),
});
export type AlaCarteItemValues = z.infer<typeof AlaCarteItemSchema>;
