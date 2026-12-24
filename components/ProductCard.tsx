'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useStore } from '@/lib/store-context';
import { formatPrice } from '@/lib/currency';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export default function ProductCard({ product, compact = false }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const isSaved = wishlist.includes(product.id);
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const fullStars = Math.round(product.rating);

  return (
    <article className="group relative flex flex-col cream-panel rounded-[20px] p-3 border border-[#e6ca8e]/70 hover:-translate-y-1 transition-transform duration-200 h-full">
      {/* Wishlist heart button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id);
        }}
        aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className={`absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
          isSaved
            ? 'bg-[#fee4e2] border-[#d62818]/40 text-[#d62818]'
            : 'bg-[#fff9ec]/95 border-[#d6b26a]/70 text-[#2c1606] hover:bg-[#f6e4bc]'
        }`}
      >
        <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#d62818]' : ''}`} />
      </button>

      {/* Product image linking to detail page */}
      <Link
        href={`/product/${product.id}`}
        className="relative block w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-[#fdf0d5] mb-3"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
          referrerPolicy="no-referrer"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Details */}
      <div className="flex flex-col flex-1 px-0.5">
        <Link href={`/product/${product.id}`} className="focus:outline-none">
          <h3 className="font-semibold text-[15px] leading-snug text-[#2c1606] group-hover:text-[#9c5a08] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-[12.5px] text-[#6a4423] mt-0.5 line-clamp-1">{product.shortSubtitle}</p>

        {/* Price row */}
        <div className="flex items-baseline gap-2 mt-2 tabular-nums">
          <span className="text-[16px] font-extrabold text-[#2c1606]">
            {formatPrice(product.price)}
          </span>
          {discountPct > 0 && (
            <span className="text-[13px] text-[#8d6b4a] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Ratings row */}
        <div className="flex items-center gap-1 mt-1.5">
          <div className="flex items-center gap-0.5" aria-label={`Rated ${product.rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i <= fullStars ? 'fill-[#f0a818] text-[#d98c08]' : 'text-[#d8c196]'
                }`}
              />
            ))}
          </div>
          <span className="text-[12px] font-semibold text-[#5c381a] tabular-nums">
            ({product.rating.toFixed(1)})
          </span>
        </div>

        {/* Add to cart CTA aligned cleanly at bottom */}
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product.id, 1, true)}
          className={`mt-auto pt-3 w-full ${compact ? 'text-xs' : 'text-[13px]'}`}
        >
          <span
            className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 font-bold transition-all cursor-pointer ${
              product.stock <= 0
                ? 'bg-[#e8d9be] text-[#8a6e4c] cursor-not-allowed'
                : 'gold-btn'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </span>
        </button>
      </div>
    </article>
  );
}
