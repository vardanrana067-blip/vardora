'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/seed-data';
import { formatPrice } from '@/lib/currency';
import { useStore } from '@/lib/store-context';

export default function CartDrawer() {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    products,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTotal,
    appliedCouponCode,
    updateCartQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-[#220e02]/65 backdrop-blur-xs"
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md cream-panel flex flex-col border-l border-[#d6b26a]/70 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#d6b26a]/45">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#2c1606]" />
                <h2 className="font-display text-xl font-bold text-[#2c1606]">Your Toy Cart</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f3dfba] text-[#2c1606] hover:bg-[#f5bf2f] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free shipping meter */}
            <div className="px-5 py-3 bg-[#f3e1bc]/70 border-b border-[#d6b26a]/35">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#3f2008] mb-1.5">
                <Truck className="w-4 h-4 text-[#9c5a08] shrink-0" />
                {remainingForFreeShip > 0 ? (
                  <span>
                    Add <strong className="tabular-nums">{formatPrice(remainingForFreeShip)}</strong> more for{' '}
                    <strong>Free Shipping!</strong>
                  </span>
                ) : (
                  <span className="text-[#1f6b39]">You unlocked Free Standard Shipping!</span>
                )}
              </div>
              <div className="w-full h-2 rounded-full bg-[#e3cba0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#d99514] to-[#f5bf2f] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {detailedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#f3dfba] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-[#9c5a08]" />
                  </div>
                  <p className="font-display text-lg font-bold text-[#2c1606]">Your cart is empty</p>
                  <p className="text-sm text-[#6a4423] mt-1 max-w-xs">
                    Explore plush friends, building sets, RC vehicles, and puzzles ready for adventure.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="gold-btn mt-5 rounded-full px-6 py-2.5 text-sm font-bold"
                  >
                    Browse Toys
                  </Link>
                </div>
              ) : (
                detailedItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3 p-3 rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/60"
                  >
                    <Link
                      href={`/product/${product.id}`}
                      onClick={() => setCartOpen(false)}
                      className="relative w-20 h-20 rounded-xl bg-[#fff5e2] shrink-0 overflow-hidden"
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="80px"
                        referrerPolicy="no-referrer"
                        className="object-contain p-1"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${product.id}`}
                            onClick={() => setCartOpen(false)}
                            className="font-semibold text-sm text-[#2c1606] hover:text-[#9c5a08] line-clamp-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-[#6a4423]">{product.shortSubtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#8d6b4a] hover:text-[#d62818] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center rounded-full border border-[#d6b26a]/70 bg-[#fcf2dc]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#2c1606] hover:text-[#9c5a08] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums text-[#2c1606]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#2c1606] hover:text-[#9c5a08] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-extrabold text-[#2c1606] tabular-nums">
                          {formatPrice(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer totals + coupon */}
            {detailedItems.length > 0 && (
              <div className="p-5 bg-[#f7e7c6] border-t border-[#d6b26a]/55 space-y-3">
                {appliedCouponCode ? (
                  <div className="flex items-center justify-between rounded-xl bg-[#e6f4ea] border border-[#2f8f4e]/35 px-3 py-2 text-xs font-semibold text-[#1f6b39]">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Coupon <strong>{appliedCouponCode}</strong> applied
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponMsg(null);
                      }}
                      className="underline hover:text-[#124523] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon code (try TOYS)"
                        className="flex-1 rounded-full bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2 text-xs font-medium text-[#2c1606] placeholder:text-[#8d6b4a] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-[#2c1606] text-[#ffd859] px-4 py-2 text-xs font-bold hover:bg-[#4a2606] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Apply
                      </button>
                    </div>
                    {couponMsg && (
                      <p
                        className={`text-[11px] font-semibold px-2 ${
                          couponMsg.ok ? 'text-[#1f6b39]' : 'text-[#b42318]'
                        }`}
                      >
                        {couponMsg.text}
                      </p>
                    )}
                  </form>
                )}

                <div className="space-y-1.5 text-sm text-[#4a2b10]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums">{formatPrice(cartSubtotal)}</span>
                  </div>
                  {cartDiscount > 0 && (
                    <div className="flex justify-between text-[#1f6b39] font-semibold">
                      <span>Discount ({appliedCouponCode})</span>
                      <span className="tabular-nums">−{formatPrice(cartDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-semibold tabular-nums">
                      {cartShipping === 0 ? 'FREE' : formatPrice(cartShipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#d6b26a]/60 text-base font-extrabold text-[#2c1606]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="gold-btn w-full flex items-center justify-center rounded-full py-3 text-sm font-extrabold tracking-wide"
                >
                  PROCEED TO CHECKOUT
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
