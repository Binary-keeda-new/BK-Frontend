// Pure Tech Shop filtering/pagination, extracted from the page so it can be unit tested.
// Behaviour is identical to the previous inline logic except that category matching is case-insensitive.

export type ShopProduct = {
  _id: string;
  productName: string;
  category: string;
  brand: string;
  currentPrice: number;
};

export type ShopFilters = {
  searchTerm: string;
  categories: string[];
  brands: string[];
  priceRanges: string[];
  wishlistOnly: boolean;
  wishlist: string[];
};

const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();

export function matchesPriceRange(range: string, price: number): boolean {
  switch (range) {
    case "Under ₹5,000": return price < 5000;
    case "₹5,000 – ₹20,000": return price >= 5000 && price <= 20000;
    case "₹20,000 – ₹50,000": return price > 20000 && price <= 50000;
    case "₹50,000 – ₹1,00,000": return price > 50000 && price <= 100000;
    case "Above ₹1,00,000": return price > 100000;
    default: return false;
  }
}

export function filterProducts<T extends ShopProduct>(products: T[], f: ShopFilters): T[] {
  const term = f.searchTerm.toLowerCase();
  return products.filter((p) => {
    const matchesSearch = p.productName.toLowerCase().includes(term);
    const matchesCategory = f.categories.length === 0 || f.categories.some((c) => norm(c) === norm(p.category));
    const matchesBrand = f.brands.length === 0 || f.brands.includes(p.brand);
    const matchesPrice = f.priceRanges.length === 0 || f.priceRanges.some((r) => matchesPriceRange(r, p.currentPrice));
    const matchesWishlist = !f.wishlistOnly || f.wishlist.includes(p._id);
    return matchesSearch && matchesCategory && matchesBrand && matchesPrice && matchesWishlist;
  });
}

// Out-of-range pages are clamped, so a narrowed result can never render an empty page.
export function paginate<T>(items: T[], page: number, perPage: number) {
  const totalPages = Math.ceil(items.length / perPage);
  const current = Math.min(Math.max(1, page), Math.max(1, totalPages));
  return { totalPages, page: current, items: items.slice((current - 1) * perPage, current * perPage) };
}
