'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface HeroSlide {
  id: string;
  eyebrow: string;
  brandTitle: string;
  brandSub: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'main',
    eyebrow: 'PLAY. LEARN. GROW.',
    brandTitle: 'VARDORA',
    brandSub: 'Kids Toy Shop',
    description: 'Discover the perfect toys for every age and every adventure.',
    primaryCta: { label: 'SHOP NOW', href: '/shop' },
    secondaryCta: { label: 'EXPLORE COLLECTION', href: '/shop?filter=bestsellers' },
    image: '/assets/vardora/hero-kids-toys.png',
    imageAlt: 'Happy cartoon kids with teddy bear, rocking horse, building blocks, rocket, and toy car',
  },
  {
    id: 'robotics',
    eyebrow: 'SMART PLAY & STEM',
    brandTitle: 'VARDORA',
    brandSub: 'Robot Adventures',
    description: 'Programmable buddies and high-speed RC racers built to spark curiosity.',
    primaryCta: { label: 'SHOP DEALS', href: '/shop?category=remote-control' },
    secondaryCta: { label: 'VIEW NEW ARRIVALS', href: '/shop?filter=new' },
    image: '/assets/vardora/promo-robot.png',
    imageAlt: 'Astro Smart Robot interactive coding buddy',
  },
  {
    id: 'dinosaurs',
    eyebrow: 'PREHISTORIC WONDERS',
    brandTitle: 'VARDORA',
    brandSub: 'Dino Collection',
    description: 'Poseable explorers and action figures crafted for endless storytelling.',
    primaryCta: { label: 'SHOP ACTION TOYS', href: '/shop?category=action-figures' },
    secondaryCta: { label: 'EXPLORE SALE', href: '/shop?filter=sale' },
    image: '/assets/vardora/promo-dinosaur.png',
    imageAlt: 'Green articulated T-Rex adventure dinosaur toy',
  },
  {
    id: 'heirloom',
    eyebrow: 'CRAFTED TO LAST',
    brandTitle: 'VARDORA',
    brandSub: 'Wooden Classics',
    description: 'Montessori activity cubes and heirloom rocking rides finished with safe paints.',
    primaryCta: { label: 'SHOP WOODEN TOYS', href: '/shop?category=wooden-toys' },
    secondaryCta: { label: 'GIFT BY AGE', href: '/shop?age=0-2%20Years' },
    image: '/assets/vardora/vardora-wooden-hero.jpg',
    imageAlt: 'Happy toddler building wooden blocks with stacking rings, wooden car, and pine trees in warm VARDORA lighting',
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[active];

  return (
    <section className="vardora-shell pt-1 pb-4">
      <div className="relative overflow-hidden rounded-[26px] border border-[#f5bf2f]/30 bg-gradient-to-r from-[#3b1c04] via-[#5e2f07] to-[#8f4e0c] shadow-[0_18px_48px_-14px_rgba(18,7,0,0.68)] min-h-[370px] sm:min-h-[410px] lg:min-h-[445px] flex items-center">
        {/* Warm golden spotlight glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/3 w-[480px] h-[480px] rounded-full opacity-30 blur-3xl"
          style={{
            background: 'radial-gradient(circle, #ffd859 0%, rgba(217,149,20,0.18) 50%, transparent 75%)',
          }}
        />

        {/* Right-side artwork with seamless warm brown edge fade */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 right-0 w-full md:w-[64%] lg:w-[60%]"
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 60vw"
              referrerPolicy="no-referrer"
              className="object-cover object-right md:object-center opacity-35 md:opacity-100"
            />
            {/* Smooth scrim so text on left always exceeds WCAG AA contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#3b1c04] via-[#4d2506]/85 to-transparent md:w-[58%]" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#3b1c04]/70 to-transparent md:hidden" />
          </motion.div>
        </AnimatePresence>

        {/* Left Copy Content */}
        <div className="relative z-10 w-full md:w-[56%] lg:w-[50%] px-6 sm:px-10 lg:px-14 py-10 sm:py-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="font-display text-sm sm:text-base font-semibold tracking-[0.14em] text-[#ffd859] mb-1.5">
                {slide.eyebrow}
              </p>
              <h1 className="font-display leading-[0.98] tracking-tight text-balance">
                <span className="block text-[clamp(2.85rem,6vw,4.6rem)] font-bold text-[#fffdf6] drop-shadow-[0_4px_0_rgba(24,48,96,0.92)]">
                  {slide.brandTitle}
                </span>
                <span className="block text-[clamp(2.1rem,4.5vw,3.35rem)] font-bold text-[#ffd859] drop-shadow-[0_3px_0_rgba(62,30,4,0.85)] mt-0.5">
                  {slide.brandSub}
                </span>
              </h1>
              <p className="mt-4 max-w-md text-[15px] sm:text-base text-[#f8e7c5] font-medium leading-relaxed">
                {slide.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href={slide.primaryCta.href}
                  className="gold-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-extrabold tracking-wide whitespace-nowrap shrink-0"
                >
                  <span>{slide.primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={slide.secondaryCta.href}
                  className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-bold tracking-wide text-[#fff7e6] border border-[#f5d48a]/75 bg-[#3a1d04]/40 hover:bg-[#3a1d04]/70 hover:border-[#ffd859] transition-colors whitespace-nowrap shrink-0"
                >
                  {slide.secondaryCta.label}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Interactive Slide Dots matching reference */}
          <div className="mt-8 flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Show slide ${idx + 1}: ${s.brandSub}`}
                onClick={() => setActive(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === active
                    ? 'w-6 bg-[#fff9ed] shadow-[0_0_8px_rgba(255,216,89,0.65)]'
                    : 'w-2.5 border border-[#fff7e6]/80 bg-transparent hover:bg-[#fff7e6]/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
