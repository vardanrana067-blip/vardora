'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  RefreshCcw,
  Search,
  ShoppingCart,
  Tag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/seed-data';
import { useStore } from '@/lib/store-context';

const AGE_GROUPS = ['0-2 Years', '3-5 Years', '6-8 Years', '9+ Years'];

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, currentUser, setCartOpen, setSearchOpen } = useStore();
  const [openMenu, setOpenMenu] = useState<'category' | 'age' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpenMenu(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim announcement bar matching reference */}
      <div className="bg-[#3a1d04]/95 border-b border-[#f5bf2f]/20 text-[#fff4d8] backdrop-blur-sm">
        <div className="vardora-shell py-1.5 flex items-center justify-between gap-4 text-[11px] sm:text-xs font-semibold tracking-wide">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <Truck className="w-3.5 h-3.5 text-[#f5bf2f] shrink-0" />
            <span>Free Shipping on Orders Over ₹1,999</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
            <Tag className="w-3.5 h-3.5 text-[#f5bf2f] shrink-0" />
            <span>
              10% Off Your First Order <span className="text-[#f5bf2f]">|</span> Use Code:{' '}
              <strong className="text-[#ffd859]">TOYS</strong>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
            <RefreshCcw className="w-3.5 h-3.5 text-[#f5bf2f] shrink-0" />
            <span>Easy Returns Within 30 Days</span>
          </div>
        </div>
      </div>

      {/* Main rounded cream navigation bar */}
      <div className="vardora-shell pt-2.5 pb-2" ref={menuRef}>
        <div className="relative cream-panel rounded-[22px] px-3 sm:px-5 py-2 flex items-center justify-between gap-3 border border-[#e3c78d]/70">
          {/* Left: VARDORA exact logo */}
          <Link
            href="/"
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d99514] rounded-xl"
            aria-label="VARDORA Kids Toy Shop Home"
          >
            <div className="relative w-[138px] sm:w-[168px] h-[40px] sm:h-[46px] overflow-hidden rounded-xl">
              <Image
                src="/assets/vardora/vardora-logo.png"
                alt="VARDORA Kids Toy Shop"
                fill
                priority
                sizes="(max-width: 640px) 138px, 168px"
                referrerPolicy="no-referrer"
                className="object-contain object-left mix-blend-multiply"
              />
            </div>
          </Link>

          {/* Center: Single-line navigation matching reference */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-bold text-[#2c1606] tracking-wide"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'category' ? null : 'category'))}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 hover:text-[#9c5a08] border-b-2 border-[#2c1606]/70 hover:border-[#9c5a08] transition-colors cursor-pointer"
              >
                <span>SHOP BY CATEGORY</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'category' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'category' && (
                <div className="absolute left-0 top-full mt-3 w-[440px] cream-panel rounded-2xl p-4 border border-[#dfbf7f] z-50">
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#f2dfb5]/70 transition-colors"
                      >
                        <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#d6b26a]">
                          <Image
                            src={cat.image}
                            alt={cat.name}
                            fill
                            sizes="40px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                        <span className="text-sm font-semibold text-[#2c1606] whitespace-nowrap">
                          {cat.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'age' ? null : 'age'))}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 hover:text-[#9c5a08] transition-colors cursor-pointer"
              >
                <span>AGE</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'age' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'age' && (
                <div className="absolute left-0 top-full mt-3 w-48 cream-panel rounded-2xl p-2 border border-[#dfbf7f] z-50">
                  {AGE_GROUPS.map((age) => (
                    <Link
                      key={age}
                      href={`/shop?age=${encodeURIComponent(age)}`}
                      className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#2c1606] hover:bg-[#f2dfb5]/80 transition-colors"
                    >
                      {age}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/shop#brands"
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#9c5a08] transition-colors"
            >
              BRANDS
            </Link>
            <Link
              href="/shop?filter=bestsellers"
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#9c5a08] transition-colors"
            >
              BEST SELLERS
            </Link>
            <Link
              href="/shop?filter=new"
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#9c5a08] transition-colors"
            >
              NEW ARRIVALS
            </Link>
            <Link
              href="/shop?filter=sale"
              className="whitespace-nowrap shrink-0 py-1 text-[#d62818] hover:text-[#a81c10] font-extrabold transition-colors"
            >
              SALE
            </Link>
          </nav>

          {/* Right: Search, Account, Cart icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search toys"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-[#d6b26a]/70 bg-[#fff9ec] text-[#2c1606] hover:bg-[#f5e1b3] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <Link
              href="/account"
              aria-label={currentUser ? `Account (${currentUser.name})` : 'Sign in or Register'}
              title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'Account'}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-[#d6b26a]/70 bg-[#fff9ec] text-[#2c1606] hover:bg-[#f5e1b3] transition-colors"
            >
              <User className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && !currentUser && (
                <span className="sr-only">{wishlist.length} saved items</span>
              )}
              {currentUser && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#2f8f4e] border-2 border-[#fff9ec]" />
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-[#d6b26a]/70 bg-[#fff9ec] text-[#2c1606] hover:bg-[#f5e1b3] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#2c1606] text-[#ffd859] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center border border-[#d6b26a]/70 bg-[#fff9ec] text-[#2c1606] hover:bg-[#f5e1b3] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 cream-panel rounded-2xl p-4 border border-[#dfbf7f] space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm font-bold text-[#2c1606]">
              <Link href="/shop" className="px-3 py-2 rounded-xl bg-[#f5e5c2]/60 hover:bg-[#f5e5c2]">
                All Toys
              </Link>
              <Link
                href="/shop?filter=bestsellers"
                className="px-3 py-2 rounded-xl bg-[#f5e5c2]/60 hover:bg-[#f5e5c2]"
              >
                Best Sellers
              </Link>
              <Link
                href="/shop?filter=new"
                className="px-3 py-2 rounded-xl bg-[#f5e5c2]/60 hover:bg-[#f5e5c2]"
              >
                New Arrivals
              </Link>
              <Link
                href="/shop?filter=sale"
                className="px-3 py-2 rounded-xl bg-[#fee7e5] text-[#d62818]"
              >
                Sale Deals
              </Link>
              <Link
                href="/wishlist"
                className="px-3 py-2 rounded-xl bg-[#f5e5c2]/60 hover:bg-[#f5e5c2]"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                href="/track-order"
                className="px-3 py-2 rounded-xl bg-[#f5e5c2]/60 hover:bg-[#f5e5c2]"
              >
                Track Order
              </Link>
              <Link
                href="/admin"
                className="px-3 py-2 rounded-xl bg-[#2c1606] text-[#ffd859] col-span-2 text-center"
              >
                Admin Dashboard
              </Link>
            </div>
            <div className="border-t border-[#d6b26a]/40 pt-3">
              <p className="text-[11px] font-bold text-[#6a4423] mb-2 uppercase tracking-wider">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className="px-2.5 py-1.5 rounded-lg bg-[#fff9ec] border border-[#d6b26a]/50 text-xs font-semibold text-[#2c1606]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
