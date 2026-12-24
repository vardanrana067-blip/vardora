'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { BRANDS } from '@/lib/seed-data';

export default function BrandStrip() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollRight() {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({ left: 260, behavior: 'smooth' });
  }

  return (
    <section id="brands" className="vardora-shell py-4">
      <div className="cream-panel rounded-[22px] px-4 sm:px-6 py-3.5 flex items-center gap-4 border border-[#e3c78d]/75">
        <h2 className="font-display text-base sm:text-lg font-bold tracking-wide text-[#2c1606] whitespace-nowrap shrink-0">
          TOP BRANDS
        </h2>

        <div
          ref={scrollerRef}
          className="flex-1 flex items-center justify-between gap-5 sm:gap-7 overflow-x-auto no-scrollbar py-1"
        >
          {BRANDS.map((brand) => (
            <Link
              key={brand.id}
              href={`/shop?brand=${encodeURIComponent(brand.name)}`}
              title={`Shop ${brand.name}`}
              className="relative h-9 w-[82px] sm:w-[92px] shrink-0 flex items-center justify-center rounded-lg hover:scale-105 transition-transform"
            >
              <Image
                src={brand.logo}
                alt={brand.name}
                fill
                sizes="92px"
                referrerPolicy="no-referrer"
                className="object-contain mix-blend-multiply"
              />
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={scrollRight}
          aria-label="Scroll brands right"
          className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f3dfba] border border-[#d6b26a]/70 text-[#2c1606] hover:bg-[#f5bf2f] transition-colors shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
