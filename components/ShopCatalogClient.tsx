'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { BRANDS, CATEGORIES } from '@/lib/seed-data';
import { formatPrice } from '@/lib/currency';
import { useStore } from '@/lib/store-context';
import ProductCard from './ProductCard';

const AGE_GROUPS = ['0-2 Years', '3-5 Years', '6-8 Years', '9+ Years'];
const HIDDEN_SIDEBAR_CATEGORIES = new Set(['building-blocks', 'baby-toys', 'action-figures']);

export default function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { products } = useStore();

  const initialCategory = searchParams.get('category') || 'all';
  const initialAge = searchParams.get('age') || 'all';
  const initialBrand = searchParams.get('brand') || 'all';
  const initialFilter = searchParams.get('filter') || 'all';
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [age, setAge] = useState(initialAge);
  const [brand, setBrand] = useState(initialBrand);
  const [collection, setCollection] = useState(initialFilter);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Sync URL updates when navigating between header links while already on /shop
  const urlKey = searchParams.toString();
  const [lastUrlKey, setLastUrlKey] = useState(urlKey);
  if (urlKey !== lastUrlKey) {
    setLastUrlKey(urlKey);
    setCategory(searchParams.get('category') || 'all');
    setAge(searchParams.get('age') || 'all');
    setBrand(searchParams.get('brand') || 'all');
    setCollection(searchParams.get('filter') || 'all');
    setQuery(searchParams.get('q') || '');
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (age !== 'all' && p.ageGroup !== age) return false;
      if (brand !== 'all' && p.brand.toLowerCase() !== brand.toLowerCase()) return false;
      if (collection === 'bestsellers' && !p.isBestSeller) return false;
      if (collection === 'new' && !p.isNewArrival) return false;
      if (collection === 'sale' && !p.isOnSale) return false;
      if (p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.shortSubtitle} ${p.brand} ${p.category} ${p.ageGroup} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, query, category, age, brand, collection, maxPrice, sortBy]);

  function resetAll() {
    setQuery('');
    setCategory('all');
    setAge('all');
    setBrand('all');
    setCollection('all');
    setMaxPrice(2000);
    setSortBy('featured');
    router.push('/shop');
  }

  const activeCategoryObj = CATEGORIES.find((c) => c.slug === category);
  const heading =
    activeCategoryObj?.name ||
    (collection === 'bestsellers'
      ? 'Best Sellers'
      : collection === 'new'
      ? 'New Arrivals'
      : collection === 'sale'
      ? 'Sale Deals'
      : brand !== 'all'
      ? `${brand} Toys`
      : age !== 'all'
      ? `Toys for ${age}`
      : 'All Toys');

  return (
    <div className="space-y-4 pb-6">
      <section className="vardora-shell pt-2">
        {/* Page Header Banner */}
        <div className="cream-panel rounded-[24px] p-5 sm:p-7 border border-[#e3c78d]/75 mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-[#9c5a08] uppercase">
              VARDORA Toy Collection
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606] mt-0.5">
              {heading}
            </h1>
            <p className="text-sm text-[#6a4423] mt-1">
              Showing <strong className="tabular-nums">{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'toy' : 'toys'} ready to ship.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search className="w-4 h-4 text-[#8d6b4a] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by keyword..."
                className="w-full rounded-full bg-[#fffaf0] border border-[#d6b26a] pl-9 pr-4 py-2 text-sm text-[#2c1606] placeholder:text-[#8d6b4a] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="rounded-full bg-[#fffaf0] border border-[#d6b26a] px-4 py-2 text-sm font-semibold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFiltersMobile((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-[#2c1606] text-[#ffd859] px-4 py-2 text-sm font-bold cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Main Grid with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Sidebar Filters */}
          <aside
            className={`lg:col-span-3 cream-panel rounded-[22px] p-5 border border-[#e3c78d]/75 space-y-5 ${
              showFiltersMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#2c1606]">Filters</h2>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#9c5a08] hover:text-[#2c1606] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Collection tabs */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6a4423] mb-2">
                Collection
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'bestsellers', label: 'Best Sellers' },
                  { id: 'new', label: 'New' },
                  { id: 'sale', label: 'On Sale' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCollection(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      collection === opt.id
                        ? 'bg-[#2c1606] text-[#ffd859]'
                        : 'bg-[#f5e5c2]/70 text-[#4a2b10] hover:bg-[#f5e5c2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6a4423] mb-2">
                Category
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    category === 'all'
                      ? 'bg-[#f5bf2f] text-[#2c1606]'
                      : 'text-[#4a2b10] hover:bg-[#f3e1bc]/70'
                  }`}
                >
                  <span>All Categories</span>
                  <span className="text-xs opacity-75 tabular-nums">{products.length}</span>
                </button>
                {CATEGORIES.filter((cat) => !HIDDEN_SIDEBAR_CATEGORIES.has(cat.slug)).map((cat) => {
                  const count = products.filter((p) => p.category === cat.slug).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.slug)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        category === cat.slug
                          ? 'bg-[#f5bf2f] text-[#2c1606]'
                          : 'text-[#4a2b10] hover:bg-[#f3e1bc]/70'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs opacity-75 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Age Group */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6a4423] mb-2">
                Age Group
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setAge('all')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    age === 'all' ? 'bg-[#2c1606] text-[#ffd859]' : 'bg-[#f5e5c2]/70 text-[#4a2b10]'
                  }`}
                >
                  Any
                </button>
                {AGE_GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setAge(g)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                      age === g ? 'bg-[#2c1606] text-[#ffd859]' : 'bg-[#f5e5c2]/70 text-[#4a2b10]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div>
              <label
                htmlFor="brand-filter"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#6a4423] mb-2"
              >
                Brand
              </label>
              <select
                id="brand-filter"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm font-semibold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              >
                <option value="all">All Brands</option>
                {BRANDS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Price */}
            <div>
              <div className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-[#6a4423] mb-2">
                <span>Max Price</span>
                <span className="tabular-nums text-[#2c1606]">{formatPrice(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={500}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#d99514]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFiltersMobile(false)}
              className="lg:hidden w-full gold-btn rounded-full py-2 text-sm font-bold inline-flex items-center justify-center gap-1"
            >
              <X className="w-4 h-4" />
              Done
            </button>
          </aside>

          {/* Products Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="cream-panel rounded-[22px] p-12 text-center border border-[#e3c78d]/75">
                <p className="font-display text-2xl font-bold text-[#2c1606]">No toys found</p>
                <p className="text-sm text-[#6a4423] mt-1">
                  Try widening your price slider or clearing a filter to see more toys.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="gold-btn mt-5 rounded-full px-6 py-2.5 text-sm font-bold cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
