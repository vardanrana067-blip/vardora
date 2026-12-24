'use client';

import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import ProductCard from '@/components/ProductCard';

export default function WishlistPage() {
  const { products, wishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="vardora-shell py-4 space-y-5">
      <div className="cream-panel rounded-[24px] p-6 sm:p-8 border border-[#e3c78d]/75 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#9c5a08]">
            Saved Favorites
          </p>
          <h1 className="font-display text-3xl font-bold text-[#2c1606] mt-0.5">
            My Wishlist ({savedProducts.length})
          </h1>
        </div>
        <Link href="/shop" className="gold-btn rounded-full px-5 py-2.5 text-sm font-bold whitespace-nowrap">
          Keep Shopping
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="cream-panel rounded-[24px] p-12 text-center border border-[#e3c78d]/75">
          <div className="w-16 h-16 rounded-full bg-[#f3dfba] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-[#9c5a08]" />
          </div>
          <p className="font-display text-xl font-bold text-[#2c1606]">No saved toys yet</p>
          <p className="text-sm text-[#6a4423] mt-1">
            Tap the heart icon on any toy to save it here for birthdays and holidays.
          </p>
          <Link href="/shop" className="gold-btn mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-bold">
            Explore Toys
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
