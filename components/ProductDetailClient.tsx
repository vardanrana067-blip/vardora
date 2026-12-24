'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RefreshCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPrice } from '@/lib/currency';
import { CATEGORIES } from '@/lib/seed-data';
import ProductCard from './ProductCard';

export default function ProductDetailClient({ productId }: { productId: string }) {
  const router = useRouter();
  const { products, wishlist, toggleWishlist, addToCart, reviews, addReview } = useStore();
  const product = products.find((p) => p.id === productId);

  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);

  const [revAuthor, setRevAuthor] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  if (!product) {
    return (
      <div className="vardora-shell py-16">
        <div className="cream-panel rounded-[24px] p-12 text-center border border-[#e3c78d]/75">
          <h1 className="font-display text-3xl font-bold text-[#2c1606]">Toy Not Found</h1>
          <p className="text-sm text-[#6a4423] mt-2">
            This toy may have been removed or renamed in the catalog.
          </p>
          <Link href="/shop" className="gold-btn mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-bold">
            Explore All Toys
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const isSaved = wishlist.includes(product.id);
  const catObj = CATEGORIES.find((c) => c.slug === product.category);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  const fallbackRelated = related.length ? related : products.filter((p) => p.id !== product.id).slice(0, 4);

  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  function handleBuyNow() {
    addToCart(product!.id, qty, false);
    router.push('/checkout');
  }

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!revTitle.trim() || !revComment.trim()) return;
    addReview({
      productId: product!.id,
      author: revAuthor || 'Happy Parent',
      rating: revRating,
      title: revTitle,
      comment: revComment,
    });
    setRevAuthor('');
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
  }

  return (
    <div className="vardora-shell py-4 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#f3dfb4]">
        <Link href="/" className="hover:text-[#ffd859]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-70" />
        <Link href="/shop" className="hover:text-[#ffd859]">Shop</Link>
        {catObj && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-70" />
            <Link href={`/shop?category=${catObj.slug}`} className="hover:text-[#ffd859]">
              {catObj.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 opacity-70" />
        <span className="text-[#ffd859]">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <section className="cream-panel rounded-[26px] p-5 sm:p-8 border border-[#e3c78d]/75 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[4/3] w-full rounded-[20px] overflow-hidden bg-[#fff9ec] border border-[#e6ca8e]/70">
            <Image
              src={gallery[selectedImage] || product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              referrerPolicy="no-referrer"
              className="object-contain p-4"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-20 h-16 rounded-xl overflow-hidden bg-[#fff9ec] border-2 transition-colors cursor-pointer ${
                    i === selectedImage ? 'border-[#d99514]' : 'border-[#e6ca8e]/60 hover:border-[#b98b34]'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    sizes="80px"
                    referrerPolicy="no-referrer"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#9c5a08]">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.ageGroup}</span>
            <span aria-hidden="true">·</span>
            <span>SKU {product.sku}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606] mt-1.5 leading-tight">
            {product.name}
          </h1>
          <p className="text-base font-semibold text-[#6a4423] mt-0.5">{product.shortSubtitle}</p>

          {/* Rating */}
          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i <= Math.round(product.rating) ? 'fill-[#f0a818] text-[#d98c08]' : 'text-[#d8c196]'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-[#2c1606] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-[#6a4423]">
              ({product.reviewCount + Math.max(0, productReviews.length - 1)} reviews)
            </span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 mt-4 pb-4 border-b border-[#d6b26a]/45 tabular-nums">
            <span className="font-display text-3xl font-bold text-[#2c1606]">
              {formatPrice(product.price)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-lg text-[#8d6b4a] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="text-xs font-extrabold text-[#b42318]">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-[15px] leading-relaxed text-[#44260e] mt-4">{product.description}</p>

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-[#3d210b]">
                  <CheckCircle2 className="w-4 h-4 text-[#2f8f4e] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Stock indicator */}
          <p
            className={`mt-4 text-xs font-bold ${
              product.stock <= 0
                ? 'text-[#b42318]'
                : product.stock <= 10
                ? 'text-[#9c5a08]'
                : 'text-[#1f6b39]'
            }`}
          >
            {product.stock <= 0
              ? 'Currently out of stock'
              : product.stock <= 10
              ? `Low stock — only ${product.stock} left`
              : `In stock (${product.stock} available)`}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#d6b26a] bg-[#fffaf0] h-11">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-full flex items-center justify-center text-[#2c1606] hover:text-[#9c5a08] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums text-[#2c1606]">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center text-[#2c1606] hover:text-[#9c5a08] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product.id, qty, true)}
              className="gold-btn flex-1 min-w-[160px] h-11 inline-flex items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="h-11 rounded-full px-6 text-sm font-bold bg-[#2c1606] text-[#ffd859] hover:bg-[#4a2606] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`w-11 h-11 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#fee4e2] border-[#d62818]/40 text-[#d62818]'
                  : 'bg-[#fffaf0] border-[#d6b26a] text-[#2c1606] hover:bg-[#f5e1b3]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-[#d62818]' : ''}`} />
            </button>
          </div>

          {/* Trust bar */}
          <div className="mt-6 grid grid-cols-3 gap-2 pt-5 border-t border-[#d6b26a]/45 text-[11.5px] font-semibold text-[#4a2b10]">
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#9c5a08] shrink-0" />
              <span>Free Ship ₹1,999+</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RefreshCcw className="w-4 h-4 text-[#9c5a08] shrink-0" />
              <span>30-Day Returns</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#9c5a08] shrink-0" />
              <span>Safety Certified</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications & Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 cream-panel rounded-[22px] p-6 border border-[#e3c78d]/75">
          <h2 className="font-display text-xl font-bold text-[#2c1606] mb-3">
            Toy Specifications
          </h2>
          <dl className="divide-y divide-[#d6b26a]/35 text-sm">
            {[
              ['Recommended Age', product.ageGroup],
              ['Brand', product.brand],
              ['Material', product.material || 'Child-safe non-toxic materials'],
              ['Dimensions', product.dimensions || 'Standard gift-box size'],
              ['Weight', product.weight || '500 g'],
              ['Safety Standard', product.safetyCert || 'ASTM F963 & EN71 Certified'],
            ].map(([label, val]) => (
              <div key={label} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6a4423] font-medium">{label}</dt>
                <dd className="text-[#2c1606] font-semibold text-right">{val}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7 cream-panel rounded-[22px] p-6 border border-[#e3c78d]/75 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#2c1606]">
            Parent Reviews ({productReviews.length})
          </h2>

          {productReviews.length === 0 ? (
            <p className="text-sm text-[#6a4423]">
              Be the first parent to share how your child loves {product.name}!
            </p>
          ) : (
            <div className="space-y-3">
              {productReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl bg-[#fffaf0] border border-[#e3c78d]/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rev.rating ? 'fill-[#f0a818] text-[#d98c08]' : 'text-[#d8c196]'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs font-bold text-[#2c1606]">{rev.author}</span>
                    </div>
                    <span className="text-[11px] text-[#8d6b4a] tabular-nums">{rev.date}</span>
                  </div>
                  <p className="text-sm font-bold text-[#2c1606] mt-1.5">{rev.title}</p>
                  <p className="text-sm text-[#563316] mt-0.5">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}

          {/* Add Review Form */}
          <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-[#d6b26a]/45 space-y-3">
            <h3 className="text-sm font-extrabold text-[#2c1606]">Write a Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Your name"
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                aria-label="Rating"
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm font-semibold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              >
                <option value={5}>5 Stars — Loved it</option>
                <option value={4}>4 Stars — Great toy</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs improvement</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
            />
            <textarea
              required
              rows={2}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share what your kids loved about this toy..."
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
            />
            <button type="submit" className="gold-btn rounded-full px-5 py-2 text-xs font-extrabold cursor-pointer">
              Submit Review
            </button>
          </form>
        </div>
      </section>

      {/* Related Toys */}
      <section className="pt-2">
        <h2 className="font-display text-2xl font-bold text-[#fff7e6] mb-3.5">
          You May Also Like
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {fallbackRelated.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
