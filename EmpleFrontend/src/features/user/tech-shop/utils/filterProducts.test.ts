import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { filterProducts, paginate, type ShopProduct, type ShopFilters } from './filterProducts'

const P = (i: number, o: Partial<ShopProduct> = {}): ShopProduct => ({ _id: `p${i}`, productName: `Item ${i}`, category: 'Laptop', brand: 'Acme', currentPrice: 1000, ...o })
const none: ShopFilters = { searchTerm: '', categories: [], brands: [], priceRanges: [], wishlistOnly: false, wishlist: [] }
const products = [
  P(1, { productName: 'Phone Case', category: 'Accessories' }),
  P(2, { productName: 'Laptop Stand', category: 'accessories', brand: 'Zed' }),
  P(3, { productName: 'Gaming Laptop', category: 'Laptop', currentPrice: 60000 }),
  P(4, { productName: 'Mouse', category: 'Mouse', currentPrice: 700 }),
]

describe('Tech Shop filtering', () => {
  it('no filters returns everything', () => expect(filterProducts(products, none)).toHaveLength(4))
  it('Accessories filter matches stored value regardless of case, and nothing else', () => {
    const r = filterProducts(products, { ...none, categories: ['Accessories'] })
    expect(r.map((p) => p._id)).toEqual(['p1', 'p2'])
  })
  it('empty Accessories result is empty, not everything', () => {
    expect(filterProducts([P(3), P(4, { category: 'Mouse' })], { ...none, categories: ['Accessories'] })).toEqual([])
  })
  it('search combines with Accessories', () => {
    expect(filterProducts(products, { ...none, categories: ['Accessories'], searchTerm: 'stand' }).map((p) => p._id)).toEqual(['p2'])
    expect(filterProducts(products, { ...none, categories: ['Accessories'], searchTerm: 'gaming' })).toEqual([])
  })
  it('combines with brand and price filters', () => {
    expect(filterProducts(products, { ...none, categories: ['Accessories'], brands: ['Zed'] }).map((p) => p._id)).toEqual(['p2'])
    expect(filterProducts(products, { ...none, priceRanges: ['₹50,000 – ₹1,00,000'] }).map((p) => p._id)).toEqual(['p3'])
  })
  it('wishlist filter still works', () => {
    expect(filterProducts(products, { ...none, wishlistOnly: true, wishlist: ['p4'] }).map((p) => p._id)).toEqual(['p4'])
  })
  it('tolerates a missing category on legacy data', () => {
    expect(filterProducts([P(9, { category: undefined as unknown as string })], { ...none, categories: ['Accessories'] })).toEqual([])
  })
})

describe('Tech Shop pagination', () => {
  const many = Array.from({ length: 30 }, (_, i) => P(i, { category: i < 5 ? 'Accessories' : 'Laptop' }))
  it('paginates 12 per page', () => {
    const r = paginate(many, 3, 12)
    expect(r.totalPages).toBe(3); expect(r.items).toHaveLength(6)
  })
  it('Accessories filtered from page 3 is clamped and never empty', () => {
    const acc = filterProducts(many, { ...none, categories: ['Accessories'] })
    const r = paginate(acc, 3, 12)
    expect(r.page).toBe(1); expect(r.items).toHaveLength(5)
  })
  it('no results gives page 1 and no items', () => {
    const r = paginate([], 4, 12); expect(r.page).toBe(1); expect(r.items).toEqual([]); expect(r.totalPages).toBe(0)
  })
  it('page resets to 1 when any filter changes (guards the effect dependencies)', () => {
    const src = fs.readFileSync(path.join(__dirname, '../pages/techshop.tsx'), 'utf8')
    expect(src).toMatch(/setCurrentPage\(1\);\s*\}, \[searchTerm, selectedCategories, selectedBrands, selectedPriceRanges\]\)/)
  })
})
