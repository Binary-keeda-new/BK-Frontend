import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TECH_SHOP_CATEGORIES, canonicalCategory } from './categories'
import { filterProducts, paginate, type ShopProduct } from './filterProducts'

const P = (i: number, o: Partial<ShopProduct> = {}): ShopProduct => ({ _id: `p${i}`, productName: `Item ${i}`, category: 'Laptop', brand: 'Acme', currentPrice: 1000, ...o })
const none = { searchTerm: '', categories: [], brands: [], priceRanges: [], wishlistOnly: false, wishlist: [] }
const base = process.cwd()

describe('Books category (Audit #7)', () => {
  const products = [
    P(1, { productName: 'Clean Code', category: 'Books', brand: 'Pearson', currentPrice: 450 }),
    P(2, { productName: 'Python Crash Course', category: 'books', brand: 'NoStarch', currentPrice: 900 }),
    P(3, { productName: 'Phone Case', category: 'Accessories', brand: 'Zed', currentPrice: 300 }),
    P(4, { productName: 'Gaming Laptop', category: 'Laptop', brand: 'Acme', currentPrice: 80000 }),
    P(5, { productName: 'Algorithms Book Stand', category: 'Accessories', brand: 'Zed', currentPrice: 700 }),
  ]
  it('Books is offered by the shared list, with Accessories untouched', () => {
    expect(TECH_SHOP_CATEGORIES).toContain('Books'); expect(TECH_SHOP_CATEGORIES).toContain('Accessories')
    expect(TECH_SHOP_CATEGORIES).toHaveLength(11)
  })
  it('Books filter shows only Books, matching stored case variants', () => {
    expect(filterProducts(products, { ...none, categories: ['Books'] }).map((p) => p._id)).toEqual(['p1', 'p2'])
  })
  it('Accessories excludes Books; Books excludes Accessories (even a "book" word in the name)', () => {
    expect(filterProducts(products, { ...none, categories: ['Accessories'] }).map((p) => p._id)).toEqual(['p3', 'p5'])
    expect(filterProducts(products, { ...none, categories: ['Books'], searchTerm: 'book' })).toEqual([])
  })
  it('Books + Accessories together is the union; all categories restores everything', () => {
    expect(filterProducts(products, { ...none, categories: ['Books', 'Accessories'] })).toHaveLength(4)
    expect(filterProducts(products, none)).toHaveLength(5)
  })
  it('search, brand and price combine with Books', () => {
    expect(filterProducts(products, { ...none, categories: ['Books'], searchTerm: 'python' }).map((p) => p._id)).toEqual(['p2'])
    expect(filterProducts(products, { ...none, categories: ['Books'], brands: ['Pearson'] }).map((p) => p._id)).toEqual(['p1'])
    expect(filterProducts(products, { ...none, categories: ['Books'], priceRanges: ['Under ₹5,000'] })).toHaveLength(2)
    expect(filterProducts(products, { ...none, categories: ['Books'], priceRanges: ['Above ₹1,00,000'] })).toEqual([])
  })
  it('empty Books result is empty, not everything', () => {
    expect(filterProducts([P(9), P(10, { category: 'Mouse' })], { ...none, categories: ['Books'] })).toEqual([])
  })
  it('pagination: selecting Books from a far page lands on a valid page 1 window', () => {
    const many = Array.from({ length: 40 }, (_, i) => P(i, { category: i < 7 ? 'Books' : 'Laptop' }))
    const books = filterProducts(many, { ...none, categories: ['Books'] })
    expect(paginate(books, 4, 6).page).toBe(2) // clamped to the last page (2), never empty
    const first = paginate(books, 1, 6); expect(first.items).toHaveLength(6); expect(first.totalPages).toBe(2)
  })
  it('canonicalCategory maps stored variants to the dropdown option', () => {
    for (const v of ['books', 'BOOKS', ' Books ', 'Book', 'book']) expect(canonicalCategory(v)).toBe('Books')
    expect(canonicalCategory('accessories')).toBe('Accessories')
    expect(canonicalCategory('Legacy Thing')).toBe('Legacy Thing'); expect(canonicalCategory(undefined)).toBe('')
  })
  it('source guards: filter, admin form and page use the shared list; page resets to 1 on category change', () => {
    const read = (f: string) => readFileSync(join(base, 'src/features', f), 'utf8')
    expect(read('user/tech-shop/components/Filterbutton.tsx')).toContain('TECH_SHOP_CATEGORIES.map')
    expect(read('admin/tech-shop/components/ProductFormModal.tsx')).toContain('TECH_SHOP_CATEGORIES.map')
    expect(read('admin/tech-shop/components/ProductFormModal.tsx')).toContain('canonicalCategory(editTarget.category)')
    expect(read('user/tech-shop/pages/techshop.tsx')).toMatch(/\[searchTerm, selectedCategories, selectedBrands, selectedPriceRanges\]/)
  })
})
