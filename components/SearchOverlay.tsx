'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { CATEGORIES } from '@/lib/seed-data';
import { formatPrice } from '@/lib/currency';
import { useStore } from '@/lib/store-context';

export default function SearchOverlay() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen, products } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [isSearchOpen]);

  const [wasOpen, setWasOpen] = useState(isSearchOpen);
  if (isSearchOpen !== wasOpen) {
    setWasOpen(isSearchOpen);
    if (!isSearchOpen) setQuery('');
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSearchOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortSubtitle.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.ageGroup.toLowerCase().includes(q)
    );
  }, [query, products]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 bg-[#220e02]/70 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search VARDORA toys"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl cream-panel rounded-[24px] p-5 border border-[#dfbf7f] shadow-2xl"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5 pb-3 border-b border-[#d6b26a]/50">
              <Search className="w-5 h-5 text-[#9c5a08] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search teddy bear, LEGO, RC car, dinosaur, puzzle..."
                className="flex-1 bg-transparent text-base font-medium text-[#2c1606] placeholder:text-[#8d6b4a] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f3dfba] text-[#2c1606] hover:bg-[#f5bf2f] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            {/* Quick categories */}
            <div className="flex flex-wrap gap-1.5 py-3">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="px-3 py-1 rounded-full bg-[#fff9ed] border border-[#d6b26a]/60 text-xs font-semibold text-[#4a2b10] hover:bg-[#f5bf2f] hover:text-[#2c1606] transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto space-y-2 pt-1">
              {results.length === 0 ? (
                <p className="text-sm text-[#6a4423] text-center py-8">
                  No toys matched &ldquo;{query}&rdquo;. Try another keyword!
                </p>
              ) : (
                results.slice(0, 6).map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#f3e1bc]/70 transition-colors"
                  >
                    <div className="relative w-14 h-12 rounded-lg bg-[#fff8eb] shrink-0 overflow-hidden">
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="56px"
                        referrerPolicy="no-referrer"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#2c1606] truncate">{p.name}</p>
                      <p className="text-xs text-[#6a4423] truncate">
                        {p.brand} · {p.ageGroup}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-[#2c1606] tabular-nums">
                      {formatPrice(p.price)}
                    </span>
                  </Link>
                ))
              )}
            </div>

            <div className="pt-3 mt-2 border-t border-[#d6b26a]/40 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9c5a08] hover:text-[#2c1606] cursor-pointer"
              >
                <span>View all results in Shop</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
