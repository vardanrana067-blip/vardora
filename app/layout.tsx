import type { Metadata } from 'next';
import { Fredoka, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store-context';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import SearchOverlay from '@/components/SearchOverlay';
import ToastBanner from '@/components/ToastBanner';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VARDORA – Kids Toy Shop | Play. Learn. Grow.',
  description:
    'Discover the perfect toys for every age and every adventure at VARDORA Kids Toy Shop. Shop plush toys, building blocks, RC vehicles, wooden toys, arts & crafts, puzzles, and action figures.',
  openGraph: {
    title: 'VARDORA – Kids Toy Shop | Play. Learn. Grow.',
    description:
      'Premium toys for every age and every adventure. Free shipping over ₹1,999, easy 30-day returns, and 10% off your first order with code TOYS.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VARDORA – Kids Toy Shop',
    description: 'Discover the perfect toys for every age and every adventure.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${plusJakarta.variable}`}>
      <body suppressHydrationWarning className="antialiased selection:bg-[#f5bf2f] selection:text-[#2c1606]">
        <StoreProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
          <SearchOverlay />
          <ToastBanner />
        </StoreProvider>
      </body>
    </html>
  );
}
