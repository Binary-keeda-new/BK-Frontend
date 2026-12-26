// Single source of truth for Tech Shop categories (admin form options and the user filter), mirroring the backend
// list in techShop.categories.js. Products may still carry other stored values; this is not a restriction.
export const TECH_SHOP_CATEGORIES = [
  "Laptop", "Mobile", "Tablet", "Smart Watch", "Earbuds", "Headphones",
  "Keyboard", "Mouse", "Monitor", "Accessories", "Books",
] as const;

const key = (v: unknown) => String(v ?? "").trim().toLowerCase();
const ALIASES: Record<string, string> = { book: "Books" };

// Maps a stored value to the option it represents ("books" / "Book" -> "Books"); unknown values come back unchanged.
export function canonicalCategory(value: string | undefined | null): string {
  const v = String(value ?? "");
  const hit = TECH_SHOP_CATEGORIES.find((c) => key(c) === key(v));
  return hit ?? ALIASES[key(v)] ?? v;
}
