'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Camera,
  Headphones,
  Play,
  RefreshCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="vardora-shell pt-3 pb-8 mt-auto">
      <div className="cream-panel rounded-[26px] overflow-hidden border border-[#e3c78d]/75">
        <div className="px-6 sm:px-10 py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand column */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <Link href="/" className="relative w-[178px] h-[64px] block">
              <Image
                src="/assets/vardora/vardora-logo-footer.png"
                alt="VARDORA Kids Toy Shop"
                fill
                sizes="178px"
                referrerPolicy="no-referrer"
                className="object-contain object-left mix-blend-multiply"
              />
            </Link>
            <p className="font-display text-sm font-semibold text-[#2c1606] mt-1">
              Play. Learn. Grow.
            </p>
            <div className="flex items-center gap-2.5 mt-4">
              <a
                href="#top"
                aria-label="VARDORA Social Community"
                className="w-8 h-8 rounded-full bg-[#ecd5a7] text-[#2c1606] hover:bg-[#f5bf2f] flex items-center justify-center transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="#top"
                aria-label="VARDORA Gallery"
                className="w-8 h-8 rounded-full bg-[#ecd5a7] text-[#2c1606] hover:bg-[#f5bf2f] flex items-center justify-center transition-colors"
              >
                <Camera className="w-4 h-4" />
              </a>
              <a
                href="#top"
                aria-label="VARDORA Videos"
                className="w-8 h-8 rounded-full bg-[#ecd5a7] text-[#2c1606] hover:bg-[#f5bf2f] flex items-center justify-center transition-colors"
              >
                <Play className="w-4 h-4" />
              </a>
              <a
                href="#top"
                aria-label="VARDORA Highlights"
                className="w-8 h-8 rounded-full bg-[#ecd5a7] text-[#2c1606] hover:bg-[#f5bf2f] flex items-center justify-center transition-colors"
              >
                <Sparkles className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Info column */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-wider text-[#2c1606] uppercase mb-3">
              Info
            </h3>
            <ul className="space-y-2 text-[13px] font-medium text-[#4a2b10]">
              <li><Link href="/info/about" className="hover:text-[#9c5a08] hover:underline">About Us</Link></li>
              <li><Link href="/track-order" className="hover:text-[#9c5a08] hover:underline">Track Your Order</Link></li>
              <li><Link href="/info/contact" className="hover:text-[#9c5a08] hover:underline">Contact Us</Link></li>
            </ul>
          </div>

          {/* Customer service column */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-extrabold tracking-wider text-[#2c1606] uppercase mb-3">
              Customer Service
            </h3>
            <ul className="space-y-2 text-[13px] font-medium text-[#4a2b10]">
              <li><Link href="/info/help" className="hover:text-[#9c5a08] hover:underline">Help Center</Link></li>
              <li><Link href="/info/terms" className="hover:text-[#9c5a08] hover:underline">Terms &amp; Conditions</Link></li>
              <li><Link href="/info/privacy-policy" className="hover:text-[#9c5a08] hover:underline">Privacy Policy</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#9c5a08] hover:underline">My Wishlist</Link></li>
            </ul>
          </div>

          {/* Staff portals column */}
          <div className="lg:col-span-2">
            <ul className="space-y-2 text-[13px] font-medium text-[#4a2b10]">
              <li>
                <Link href="/admin" className="font-bold text-[#9c5a08] hover:underline">
                  Admin
                </Link>
              </li>
              <li>
                <Link href="/employee" className="font-bold text-[#9c5a08] hover:underline">
                  Employee Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust highlights column */}
          <div className="lg:col-span-3 lg:border-l border-[#d6b26a]/45 lg:pl-7 space-y-3.5">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#2c1606] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-bold text-[#2c1606]">Free Shipping</p>
                <p className="text-xs text-[#6a4423]">On Orders Over ₹1,999</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2c1606] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-bold text-[#2c1606]">Secure Payment</p>
                <p className="text-xs text-[#6a4423]">100% Safe &amp; Secure</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCcw className="w-5 h-5 text-[#2c1606] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-bold text-[#2c1606]">Easy Returns</p>
                <p className="text-xs text-[#6a4423]">Within 30 Days</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Headphones className="w-5 h-5 text-[#2c1606] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-bold text-[#2c1606]">Customer Support</p>
                <p className="text-xs text-[#6a4423]">We&apos;re Here to Help</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Payment badges */}
        <div className="bg-[#f3dca8]/85 border-t border-[#d6b26a]/50 px-6 sm:px-10 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#4a2b10]">
            © 2026 VARDORA Kids Toy Shop. All Rights Reserved.
          </p>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-[#fffdf7] border border-[#d6b26a]/60 text-[11px] font-extrabold tracking-wider text-[#1a3f8f]">
              VISA
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#fffdf7] border border-[#d6b26a]/60 text-[11px] font-bold text-[#2c1606]">
              <span className="w-3 h-3 rounded-full bg-[#eb001b] inline-block" />
              <span className="w-3 h-3 rounded-full bg-[#f79e1b] -ml-2 inline-block opacity-90" />
              <span className="ml-0.5">Mastercard</span>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#fffdf7] border border-[#d6b26a]/60 text-[11px] font-extrabold text-[#003087]">
              Pay<span className="text-[#0079c1]">Pal</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
