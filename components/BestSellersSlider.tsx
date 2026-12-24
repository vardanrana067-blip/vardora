'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import ProductCard from './ProductCard';

export default function BestSellersSlider() {
  const { products } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);

  const bestSellers = products.filter((p) => p.isBestSeller);
  const shown = bestSellers.length >= 6 ? bestSellers : products.slice(0, 6);

  function scrollByDir(dir: 'left' | 'right') {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' });
  }

  return (
    <section id="best-sellers" className="vardora-shell py-3">
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#fff7e6]">
          BEST SELLERS
        </h2>
        <Link
          href="/shop?filter=bestsellers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ffd859] hover:text-[#fff7e6] transition-colors whitespace-nowrap"
        >
          <span>VIEW ALL</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByDir('left')}
          aria-label="Scroll best sellers left"
          className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full items-center justify-center bg-[#f6e3ba] border border-[#c99b44] text-[#2c1606] hover:bg-[#f5bf2f] shadow-lg transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={trackRef}
          className="grid grid-flow-col auto-cols-[minmax(200px,46%)] sm:auto-cols-[minmax(195px,31%)] lg:grid-flow-row lg:grid-cols-6 gap-3.5 overflow-x-auto lg:overflow-visible no-scrollbar pb-2"
        >
          {shown.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByDir('right')}
          aria-label="Scroll best sellers right"
          className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full items-center justify-center bg-[#f6e3ba] border border-[#c99b44] text-[#2c1606] hover:bg-[#f5bf2f] shadow-lg transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
