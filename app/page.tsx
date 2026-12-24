import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Headphones,
  RefreshCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import HeroCarousel from '@/components/HeroCarousel';
import BestSellersSlider from '@/components/BestSellersSlider';
import { CATEGORIES } from '@/lib/seed-data';

const FEATURES = [
  { icon: Truck, title: 'FREE SHIPPING', subtitle: 'On Orders Over ₹1,999' },
  { icon: ShieldCheck, title: 'SECURE PAYMENT', subtitle: '100% Safe & Secure' },
  { icon: Star, title: 'PREMIUM QUALITY', subtitle: 'Only the Best Toys' },
  { icon: RefreshCcw, title: 'EASY RETURNS', subtitle: '30 Day Return Policy' },
  { icon: Headphones, title: 'CUSTOMER SUPPORT', subtitle: "We're Here to Help" },
];

export default function HomePage() {
  return (
    <div id="top" className="space-y-4 pb-2">
      {/* Hero Banner */}
      <HeroCarousel />

      {/* Features Strip (5 benefits matching reference) */}
      <section className="vardora-shell">
        <div className="cream-panel rounded-[22px] px-4 sm:px-6 py-4 border border-[#e3c78d]/75">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-0 lg:divide-x divide-[#c99e57]/40">
            {FEATURES.map(({ icon: Icon, title, subtitle }) => (
              <div
                key={title}
                className="flex items-center justify-center lg:justify-start gap-3 lg:px-4 first:lg:pl-1 last:lg:pr-1"
              >
                <div className="w-9 h-9 rounded-full bg-[#f3e1bc] flex items-center justify-center shrink-0">
                  <Icon className="w-[19px] h-[19px] text-[#2c1606]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11.5px] sm:text-[12px] font-extrabold tracking-wide text-[#2c1606] leading-tight whitespace-nowrap">
                    {title}
                  </p>
                  <p className="text-[11px] text-[#5e3918] leading-tight mt-0.5 whitespace-nowrap">
                    {subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category (8 circular image categories matching reference) */}
      <section id="categories" className="vardora-shell py-3">
        <div className="flex items-center gap-4 mb-5">
          <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#f5d48a]/70 to-[#f5d48a]" />
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#fff7e6] whitespace-nowrap">
            SHOP BY CATEGORY
          </h2>
          <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#f5d48a]/70 to-[#f5d48a]" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-x-3 gap-y-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <div className="relative w-24 h-24 sm:w-26 sm:h-26 lg:w-[116px] lg:h-[116px] rounded-full overflow-hidden border-[3px] border-[#fde8b4] bg-[#fff4d8] shadow-[0_10px_22px_-6px_rgba(20,8,0,0.58)] group-hover:-translate-y-1.5 group-hover:border-[#ffd859] transition-all duration-200">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="120px"
                  referrerPolicy="no-referrer"
                  className="object-cover scale-110 group-hover:scale-120 transition-transform duration-300"
                />
              </div>
              <span className="mt-2.5 text-[12px] font-extrabold tracking-wide text-[#fff7e6] group-hover:text-[#ffd859] transition-colors uppercase leading-tight">
                {cat.name}
              </span>
              <span className="text-[11px] font-medium text-[#e8ce9c] group-hover:underline mt-0.5">
                Shop Now
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers (6 products matching reference) */}
      <BestSellersSlider />

      {/* Two Large Promotional Banners (Robot & Dinosaur) */}
      <section className="vardora-shell py-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Banner: Limited Time Offer / Robot */}
          <Link
            href="/shop?filter=sale"
            className="group relative overflow-hidden rounded-[22px] border border-[#e3b963]/55 bg-gradient-to-r from-[#3a1c04] via-[#5c2f07] to-[#87480a] min-h-[195px] sm:min-h-[215px] p-6 sm:p-8 flex items-center shadow-[0_14px_32px_-12px_rgba(18,7,0,0.65)]"
          >
            <div className="relative z-10 max-w-[60%]">
              <p className="text-[12px] sm:text-xs font-extrabold tracking-[0.12em] text-[#ffd859] uppercase">
                Limited Time Offer
              </p>
              <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold leading-[1.06] text-[#fff8e8] mt-1">
                UP TO 20% OFF
              </h2>
              <p className="font-display text-base sm:text-lg font-semibold text-[#f5dfb3] mt-0.5">
                ON SELECTED TOYS
              </p>
              <span className="gold-btn mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-extrabold tracking-wide">
                <span>SHOP DEALS</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            <div className="pointer-events-none absolute right-2 sm:right-5 bottom-0 top-1 w-[44%] sm:w-[46%]">
              <Image
                src="/assets/vardora/promo-robot.png"
                alt="Astro Smart Robot deal"
                fill
                sizes="(max-width: 1024px) 44vw, 260px"
                referrerPolicy="no-referrer"
                className="object-contain object-bottom group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>

          {/* Right Banner: New Arrivals / Dinosaur */}
          <Link
            href="/shop?filter=new"
            className="group relative overflow-hidden rounded-[22px] border border-[#ffe28a]/80 bg-gradient-to-r from-[#ffdf70] via-[#fbc836] to-[#f4ae12] min-h-[195px] sm:min-h-[215px] p-6 sm:p-8 flex items-center shadow-[0_14px_32px_-12px_rgba(18,7,0,0.55)]"
          >
            <div className="relative z-10 max-w-[60%]">
              <p className="text-[12px] sm:text-xs font-extrabold tracking-[0.12em] text-[#4a2606] uppercase">
                New Arrivals
              </p>
              <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold leading-[1.06] text-[#2c1606] mt-1">
                THE LATEST TOYS
              </h2>
              <p className="font-display text-base sm:text-lg font-semibold text-[#4a2606] mt-0.5">
                FOR EVERY KID
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs sm:text-sm font-extrabold tracking-wide bg-[#4a2606] text-[#ffe27a] group-hover:bg-[#2c1606] transition-colors shadow-md">
                <span>SHOP NEW ARRIVALS</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
            <div className="pointer-events-none absolute right-2 sm:right-4 bottom-0 top-1 w-[46%] sm:w-[46%]">
              <Image
                src="/assets/vardora/promo-dinosaur.png"
                alt="Rex Adventure Dinosaur new arrival"
                fill
                sizes="(max-width: 1024px) 44vw, 270px"
                referrerPolicy="no-referrer"
                className="object-contain object-bottom group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* Featured VARDORA Wooden Classics Showcase */}
      <section className="vardora-shell py-2">
        <div className="cream-panel rounded-[26px] overflow-hidden border border-[#e3c78d]/80 shadow-[0_16px_38px_-14px_rgba(18,7,0,0.58)]">
          {/* Top Full-Width Re-Colored Hero Showcase (VARDORA logo + toddler + wooden toys) */}
          <div className="relative w-full aspect-[16/9] max-h-[430px] bg-[#2f1503] overflow-hidden">
            <Image
              src="/assets/vardora/vardora-wooden-hero.jpg"
              alt="VARDORA Wooden Classics — happy toddler playing with wooden blocks, stacking rings, car, and pine trees"
              fill
              sizes="(max-width: 1280px) 100vw, 1200px"
              referrerPolicy="no-referrer"
              className="object-cover object-center"
            />
          </div>

          {/* Copy Bar + Collection Action */}
          <div className="px-5 sm:px-8 py-5 border-b border-[#d6b26a]/45 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#fff8ea] via-[#fdf0d5] to-[#fae7be]">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9c5a08]">
                Natural Wood · Safe Paints · Play &amp; Learn
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1606] leading-tight">
                VARDORA Wooden Classics
              </h2>
              <p className="text-sm text-[#5e3918] mt-0.5 max-w-2xl">
                Heirloom wooden toys finished in warm chocolate, honey, and sage tones designed for safe imagination and early motor skills.
              </p>
            </div>
            <Link
              href="/shop?category=wooden-toys"
              className="gold-btn inline-flex items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0"
            >
              <span>SHOP WOODEN TOYS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Wooden Collection Strip + 3 Branded Quick-Shop Products */}
          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            <Link
              href="/shop?category=wooden-toys"
              className="group relative rounded-[18px] overflow-hidden border border-[#e3c78d]/80 min-h-[190px] bg-[#3b1c04] shadow-sm"
            >
              <Image
                src="/assets/vardora/vardora-wooden-banner.jpg"
                alt="VARDORA Wooden Toy Collection lineup"
                fill
                sizes="(max-width: 1024px) 50vw, 280px"
                referrerPolicy="no-referrer"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2c1606]/90 via-[#2c1606]/45 to-transparent p-3.5">
                <p className="text-[11px] font-extrabold tracking-wider text-[#ffd859] uppercase">
                  Full Set
                </p>
                <p className="font-display text-sm font-bold text-[#fff8e8]">
                  Explore All 11 Wooden Toys →
                </p>
              </div>
            </Link>

            {[
              {
                id: 'prod-rainbow-abacus',
                name: 'Wooden Rainbow Stacker',
                price: '₹899',
                image: '/assets/vardora/prod-rainbow-stacker.jpg',
              },
              {
                id: 'prod-shape-sorter-bus',
                name: 'Wooden House Sorter',
                price: '₹799',
                image: '/assets/vardora/prod-house-sorter.jpg',
              },
              {
                id: 'prod-wooden-dominos',
                name: 'Pull-Along Wooden Puppy',
                price: '₹749',
                image: '/assets/vardora/prod-pull-dog.jpg',
              },
            ].map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.id}`}
                className="group rounded-[18px] bg-[#fdf0d5] border border-[#e3c78d]/80 overflow-hidden flex flex-col hover:border-[#d99514] hover:shadow-md transition-all"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#fdf0d5]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 280px"
                    referrerPolicy="no-referrer"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-3.5 py-2.5 bg-[#fffaf0] border-t border-[#e3c78d]/60 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-[13px] font-bold text-[#2c1606] truncate">
                    {item.name}
                  </span>
                  <span className="font-display text-sm font-bold text-[#9c5a08] tabular-nums shrink-0">
                    {item.price}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured VARDORA Crochet Creations Showcase */}
      <section className="vardora-shell py-2">
        <div className="cream-panel rounded-[26px] overflow-hidden border border-[#e3c78d]/80 shadow-[0_16px_38px_-14px_rgba(18,7,0,0.58)]">
          {/* Full-Bleed Banner — zero overlay text so VARDORA logo and all 4 plushies stay clear */}
          <div className="relative w-full aspect-[16/9] max-h-[430px] bg-[#2f1503] overflow-hidden">
            <Image
              src="/assets/vardora/vardora-crochet-banner.jpg"
              alt="VARDORA Crochet Creations — handmade cotton dino, bunny, teddy bear, and octopus plushies"
              fill
              sizes="(max-width: 1280px) 100vw, 1200px"
              referrerPolicy="no-referrer"
              className="object-cover object-center"
            />
          </div>

          {/* Copy Bar + Collection Action */}
          <div className="px-5 sm:px-8 py-5 border-b border-[#d6b26a]/45 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#fff8ea] via-[#fdf0d5] to-[#fae7be]">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9c5a08]">
                Handmade With Love · Made to Snuggle
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1606] leading-tight">
                VARDORA Crochet Creations
              </h2>
              <p className="text-sm text-[#5e3918] mt-0.5 max-w-2xl">
                Soft organic cotton knit companions stitched in soothing warm tones — gentle on newborn skin and crafted under ₹2,000.
              </p>
            </div>
            <Link
              href="/shop?category=stuffed-toys"
              className="gold-btn inline-flex items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0"
            >
              <span>SHOP STUFFED TOYS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 4 Crochet Quick-Shop Product Cards */}
          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {[
              {
                id: 'prod-crochet-dino',
                name: 'Handmade Crochet Dino',
                price: '₹1,199',
                image: '/assets/vardora/prod-crochet-dino.jpg',
              },
              {
                id: 'prod-crochet-bunny',
                name: 'Handmade Crochet Bunny',
                price: '₹1,099',
                image: '/assets/vardora/prod-crochet-bunny.jpg',
              },
              {
                id: 'prod-crochet-bear',
                name: 'Crochet Teddy in Overalls',
                price: '₹1,149',
                image: '/assets/vardora/prod-crochet-bear.jpg',
              },
              {
                id: 'prod-crochet-octopus',
                name: 'Handmade Crochet Octopus',
                price: '₹949',
                image: '/assets/vardora/prod-crochet-octopus.jpg',
              },
            ].map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.id}`}
                className="group rounded-[18px] bg-[#fdf0d5] border border-[#e3c78d]/80 overflow-hidden flex flex-col hover:border-[#d99514] hover:shadow-md transition-all"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#fdf0d5]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 280px"
                    referrerPolicy="no-referrer"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-3.5 py-2.5 bg-[#fffaf0] border-t border-[#e3c78d]/60 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-[13px] font-bold text-[#2c1606] truncate">
                    {item.name}
                  </span>
                  <span className="font-display text-sm font-bold text-[#9c5a08] tabular-nums shrink-0">
                    {item.price}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Lifestyle Banner: Small Toys. Big Dreams. */}
      <section className="vardora-shell py-2">
        <div className="relative rounded-[26px] overflow-hidden border border-[#d6b26a]/45 bg-[#2b1403] shadow-[0_18px_40px_-14px_rgba(18,7,0,0.68)] min-h-[290px] sm:min-h-[340px] lg:min-h-[390px] flex items-center">
          <Image
            src="/assets/vardora/vardora-play-dreams-banner.jpg"
            alt="Small Toys. Big Dreams. — joyful child playing with toy car under warm star lights"
            fill
            sizes="(max-width: 1280px) 100vw, 1200px"
            referrerPolicy="no-referrer"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b1403] via-[#3b1c04]/85 to-transparent" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-10 max-w-xl">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffd859] mb-2">
              Play Today, A Brighter Tomorrow
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#fff8e8] leading-[1.08]">
              Small Toys.
              <br />
              Big Dreams.
            </h2>
            <p className="text-sm sm:text-base text-[#f6e3be]/90 mt-3 max-w-md leading-relaxed">
              Safe, joyful toys crafted to spark imagination for every age — thoughtfully priced under ₹2,000.
            </p>
            <div className="mt-6">
              <Link
                href="/shop"
                className="gold-btn inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs sm:text-sm font-extrabold whitespace-nowrap"
              >
                <span>EXPLORE COLLECTION</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
