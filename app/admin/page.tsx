'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Database,
  Download,
  IndianRupee,
  Lock,
  Minus,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BRANDS, CATEGORIES } from '@/lib/seed-data';
import { formatPrice } from '@/lib/currency';
import { generateVardoraSql, type SqlDialect } from '@/lib/sql-export';
import { useStore } from '@/lib/store-context';
import type { AgeGroup, Coupon, OrderStatus, Product } from '@/lib/types';

const IMAGE_PRESETS = [
  { label: 'Teddy Bear', value: '/assets/vardora/prod-teddy-bear.png' },
  { label: 'Bunny Plush', value: '/assets/vardora/prod-bunny-plush.jpg' },
  { label: 'Crochet Dino', value: '/assets/vardora/prod-crochet-dino.jpg' },
  { label: 'Crochet Bunny', value: '/assets/vardora/prod-crochet-bunny.jpg' },
  { label: 'Crochet Teddy in Overalls', value: '/assets/vardora/prod-crochet-bear.jpg' },
  { label: 'Crochet Octopus', value: '/assets/vardora/prod-crochet-octopus.jpg' },
  { label: 'Building Blocks', value: '/assets/vardora/prod-building-blocks.png' },
  { label: 'Magnetic Tiles', value: '/assets/vardora/prod-magnetic-tiles.jpg' },
  { label: 'RC Monster Car', value: '/assets/vardora/prod-rc-car.png' },
  { label: '4x4 RC Monster Jeep (9+)', value: '/assets/vardora/prod-rc-jeep-9plus.jpg' },
  { label: 'Wooden Activity Cube', value: '/assets/vardora/prod-wooden-cube.png' },
  { label: 'Wooden Train Set', value: '/assets/vardora/prod-wooden-train.jpg' },
  { label: 'Wooden Rainbow Stacker', value: '/assets/vardora/prod-rainbow-stacker.jpg' },
  { label: 'Pull-Along Wooden Puppy', value: '/assets/vardora/prod-pull-dog.jpg' },
  { label: 'Wooden House Sorter', value: '/assets/vardora/prod-house-sorter.jpg' },
  { label: 'Classic Rocking Horse', value: '/assets/vardora/prod-rocking-horse.jpg' },
  { label: 'Melody Wood Xylophone', value: '/assets/vardora/prod-xylophone.jpg' },
  { label: 'Heirloom Counting Abacus', value: '/assets/vardora/prod-abacus.jpg' },
  { label: 'Junior Carpenter Tool Box', value: '/assets/vardora/prod-toolbox.jpg' },
  { label: 'Wooden Bakery Mixer Set', value: '/assets/vardora/prod-bakery-mixer.jpg' },
  { label: 'Curved Balance Board', value: '/assets/vardora/prod-balance-board.jpg' },
  { label: 'Kids Art Set', value: '/assets/vardora/prod-art-set.png' },
  { label: 'Modeling Clay & Paint', value: '/assets/vardora/prod-craft-clay.jpg' },
  { label: 'Baby Stacking Cups', value: '/assets/vardora/prod-baby-stackers.jpg' },
  { label: 'Puzzle Game', value: '/assets/vardora/prod-puzzle-game.png' },
  { label: 'Wooden Chess Game', value: '/assets/vardora/prod-chess-game.jpg' },
  { label: 'Smart Robot', value: '/assets/vardora/promo-robot.png' },
  { label: 'T-Rex Dinosaur', value: '/assets/vardora/promo-dinosaur.png' },
  { label: 'Wooden Hero Banner', value: '/assets/vardora/vardora-wooden-hero.jpg' },
  { label: 'Wooden Lineup Banner', value: '/assets/vardora/vardora-wooden-banner.jpg' },
  { label: 'Crochet Collection Banner', value: '/assets/vardora/vardora-crochet-banner.jpg' },
  { label: 'Small Toys Big Dreams Banner', value: '/assets/vardora/vardora-play-dreams-banner.jpg' },
];

const EMPTY_FORM = {
  id: '',
  name: '',
  shortSubtitle: '',
  description: '',
  category: 'stuffed-toys',
  brand: 'LEGO',
  ageGroup: '3-5 Years' as AgeGroup,
  price: 1299,
  originalPrice: 1599,
  stock: 20,
  sku: 'VRD-NEW-001',
  image: '/assets/vardora/prod-teddy-bear.png',
  isBestSeller: false,
  isNewArrival: true,
  isOnSale: true,
};

export default function AdminDashboardPage() {
  const {
    products,
    orders,
    users,
    coupons,
    addresses,
    reviews,
    currentUser,
    loginAsDemo,
    notify,
    supabaseConnected,
    supabaseMode,
    refreshCatalog,
    replaceOrdersFromServer,
    upsertProduct,
    deleteProduct,
    adjustStock,
    updateOrderStatus,
    upsertCoupon,
    deleteCoupon,
  } = useStore();

  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'coupons' | 'backend'>('overview');
  const [sqlDialect, setSqlDialect] = useState<SqlDialect>('supabase');
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponValue, setCouponValue] = useState(15);
  const [couponMin, setCouponMin] = useState(0);
  const [couponDesc, setCouponDesc] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [syncUnlocked, setSyncUnlocked] = useState(false);
  const [backendBusy, setBackendBusy] = useState(false);
  const [backendMessage, setBackendMessage] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const metrics = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 15).length;
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    return {
      revenue,
      orderCount: orders.length,
      lowStock,
      totalUnits,
      customerCount: users.length,
    };
  }, [orders, products, users]);

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map((c) => ({
      name: c.name,
      count: products.filter((p) => p.category === c.slug).length,
      stock: products.filter((p) => p.category === c.slug).reduce((s, p) => s + p.stock, 0),
    }));
  }, [products]);

  const maxStock = Math.max(1, ...categoryBreakdown.map((c) => c.stock));

  function openNewProduct() {
    setForm({
      ...EMPTY_FORM,
      sku: `VRD-NEW-${Math.floor(100 + Math.random() * 899)}`,
    });
    setProdModalOpen(true);
  }

  function openEditProduct(p: Product) {
    setForm({
      id: p.id,
      name: p.name,
      shortSubtitle: p.shortSubtitle,
      description: p.description,
      category: p.category,
      brand: p.brand,
      ageGroup: p.ageGroup,
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      sku: p.sku,
      image: p.image,
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
      isOnSale: Boolean(p.isOnSale),
    });
    setProdModalOpen(true);
  }

  async function pushAdminMutation(url: string, init: RequestInit, okLabel?: string) {
    if (!supabaseConnected || !syncUnlocked || !adminPasscode.trim()) return;
    try {
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': adminPasscode.trim(),
          ...(init.headers || {}),
        },
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        notify(data.error || 'Could not sync change to backend.', 'error');
        return;
      }
      if (okLabel) notify(okLabel, 'success');
    } catch {
      notify('Backend sync failed — change saved locally.', 'error');
    }
  }

  async function handlePullFromBackend() {
    if (!adminPasscode.trim()) {
      setBackendMessage({ tone: 'err', text: 'Enter your server ADMIN_PASSCODE first.' });
      return;
    }
    setBackendBusy(true);
    setBackendMessage(null);
    try {
      const [catalogOk, ordersRes] = await Promise.all([
        refreshCatalog(),
        fetch('/api/supabase/admin/orders', {
          headers: { 'x-admin-passcode': adminPasscode.trim() },
          cache: 'no-store',
        }),
      ]);
      const data = (await ordersRes.json().catch(() => ({}))) as { orders?: typeof orders; error?: string };
      if (!ordersRes.ok) {
        setSyncUnlocked(false);
        setBackendMessage({ tone: 'err', text: data.error || 'Unable to verify backend access.' });
        return;
      }
      if (Array.isArray(data.orders)) {
        replaceOrdersFromServer(data.orders);
      }
      setSyncUnlocked(true);
      setBackendMessage({
        tone: 'ok',
        text: catalogOk
          ? `Connected! Loaded live catalog and ${data.orders?.length ?? 0} orders from Supabase.`
          : `Authorized! Loaded ${data.orders?.length ?? 0} orders from Supabase.`,
      });
    } catch {
      setBackendMessage({ tone: 'err', text: 'Network error while connecting to backend.' });
    } finally {
      setBackendBusy(false);
    }
  }

  async function handleSeedBackend() {
    if (!adminPasscode.trim()) {
      setBackendMessage({ tone: 'err', text: 'Enter your server ADMIN_PASSCODE first.' });
      return;
    }
    setBackendBusy(true);
    setBackendMessage(null);
    try {
      const res = await fetch('/api/supabase/admin/seed', {
        method: 'POST',
        headers: { 'x-admin-passcode': adminPasscode.trim() },
      });
      const data = (await res.json().catch(() => ({}))) as {
        seeded?: boolean;
        error?: string;
        counts?: { products: number; categories: number; orders: number };
      };
      if (!res.ok) {
        setSyncUnlocked(false);
        setBackendMessage({ tone: 'err', text: data.error || 'Unable to seed Supabase tables.' });
        return;
      }
      setSyncUnlocked(true);
      await refreshCatalog();
      setBackendMessage({
        tone: 'ok',
        text: `Seeded ${data.counts?.products ?? products.length} products, ${data.counts?.categories ?? CATEGORIES.length} categories, and ${data.counts?.orders ?? 0} sample orders into Supabase.`,
      });
    } catch {
      setBackendMessage({ tone: 'err', text: 'Network error while seeding Supabase.' });
    } finally {
      setBackendBusy(false);
    }
  }

  function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const existing = products.find((p) => p.id === form.id);
    const saved = upsertProduct({
      id: form.id || undefined,
      name: form.name.trim(),
      shortSubtitle: form.shortSubtitle.trim() || 'Premium Kids Toy',
      description:
        form.description.trim() || 'Thoughtfully crafted toy designed for safe, creative play.',
      category: form.category,
      brand: form.brand,
      ageGroup: form.ageGroup,
      price: Number(form.price) || 999,
      originalPrice: Math.max(Number(form.originalPrice) || 0, Number(form.price) || 0),
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      sku: form.sku.trim() || 'VRD-TOY',
      image: form.image,
      gallery: [form.image],
      rating: existing?.rating ?? 4.8,
      reviewCount: existing?.reviewCount ?? 12,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      isOnSale: form.isOnSale,
    });
    void pushAdminMutation('/api/supabase/admin/products', {
      method: 'POST',
      body: JSON.stringify(saved),
    });
    setProdModalOpen(false);
  }

  function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const newCoupon: Coupon = {
      code: couponCode.trim().toUpperCase(),
      type: couponType,
      value: Math.max(1, Number(couponValue) || 10),
      minOrder: Math.max(0, Number(couponMin) || 0),
      description:
        couponDesc.trim() ||
        (couponType === 'percent' ? `${couponValue}% off order` : `₹${couponValue} off order`),
      active: true,
    };
    upsertCoupon(newCoupon);
    void pushAdminMutation('/api/supabase/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(newCoupon),
    });
    setCouponCode('');
    setCouponDesc('');
  }

  return (
    <div className="vardora-shell py-4 space-y-5">
      {/* Admin Header */}
      <div className="cream-panel rounded-[24px] p-5 sm:p-7 border border-[#e3c78d]/75 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#9c5a08]">
            Store Management
          </p>
          <h1 className="font-display text-3xl font-bold text-[#2c1606] mt-0.5">
            VARDORA Admin Dashboard
          </h1>
          <p className="text-xs text-[#6a4423] mt-1">
            {supabaseConnected
              ? 'Connected to Supabase backend — unlock sync in the Backend tab to push live admin edits.'
              : 'Manage products, inventory, customer orders, and coupons — open the Backend tab to connect Supabase.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentUser?.role !== 'admin' && (
            <button
              type="button"
              onClick={() => loginAsDemo('admin')}
              className="rounded-full border border-[#d6b26a] bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer"
            >
              Switch to Demo Admin
            </button>
          )}
          <div className="inline-flex items-center rounded-full border border-[#d6b26a] bg-[#fffaf0] overflow-hidden">
            <select
              value={sqlDialect}
              onChange={(e) => setSqlDialect(e.target.value as SqlDialect)}
              aria-label="SQL dialect"
              className="bg-transparent pl-3 pr-1.5 py-2 text-xs font-bold text-[#2c1606] focus:outline-none cursor-pointer"
            >
              <option value="supabase">Supabase</option>
              <option value="mysql">MySQL</option>
              <option value="postgres">PostgreSQL</option>
            </select>
            <button
              type="button"
              onClick={() => {
                const sql = generateVardoraSql(
                  {
                    categories: CATEGORIES,
                    brands: BRANDS,
                    products,
                    coupons,
                    reviews,
                    orders,
                    addresses,
                    users,
                  },
                  sqlDialect
                );
                const blob = new Blob([sql], { type: 'application/sql;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `vardora-${sqlDialect}-database.sql`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 border-l border-[#d6b26a] px-3.5 py-2 text-xs font-extrabold text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export SQL
            </button>
          </div>
          <button
            type="button"
            onClick={openNewProduct}
            className="gold-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Toy
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'overview', label: 'Overview', icon: IndianRupee },
          { id: 'products', label: `Products (${products.length})`, icon: Box },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'customers', label: `Customers (${users.length})`, icon: Users },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
          { id: 'backend', label: 'Backend', icon: Database },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              tab === id
                ? 'gold-btn'
                : 'bg-[#3a1d04]/75 text-[#fff7e6] border border-[#f5bf2f]/30 hover:border-[#ffd859]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', val: formatPrice(metrics.revenue), icon: IndianRupee, sub: 'Active & delivered orders' },
              { label: 'Total Orders', val: String(metrics.orderCount), icon: Package, sub: 'Trackable via VRD IDs' },
              { label: 'Inventory Units', val: String(metrics.totalUnits), icon: Box, sub: `${products.length} catalog SKUs` },
              { label: 'Low Stock Alerts', val: String(metrics.lowStock), icon: AlertTriangle, sub: 'Items with ≤ 15 units' },
            ].map(({ label, val, icon: Icon, sub }) => (
              <div key={label} className="cream-panel rounded-[20px] p-5 border border-[#e3c78d]/75">
                <div className="flex items-center justify-between text-[#9c5a08]">
                  <span className="text-xs font-extrabold uppercase tracking-wider">{label}</span>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="font-display text-3xl font-bold text-[#2c1606] mt-2 tabular-nums">
                  {val}
                </p>
                <p className="text-xs text-[#6a4423] mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xl font-bold text-[#2c1606]">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-xs font-extrabold text-[#9c5a08] hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/45">
                    <tr>
                      <th className="py-2 pr-3">Order</th>
                      <th className="py-2 pr-3">Customer</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d6b26a]/25">
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id}>
                        <td className="py-2.5 pr-3 font-bold text-[#2c1606] tabular-nums">{o.id}</td>
                        <td className="py-2.5 pr-3 text-[#4a2b10]">{o.customerName}</td>
                        <td className="py-2.5 pr-3 font-semibold text-[#9c5a08]">{o.status}</td>
                        <td className="py-2.5 text-right font-bold text-[#2c1606] tabular-nums">
                          {formatPrice(o.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75">
              <h2 className="font-display text-xl font-bold text-[#2c1606] mb-3">
                Stock by Category
              </h2>
              <div className="space-y-3">
                {categoryBreakdown.map((row) => (
                  <div key={row.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-[#4a2b10]">
                      <span>{row.name}</span>
                      <span className="tabular-nums">{row.stock} units ({row.count})</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#e8d4ad] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#b86d0b] to-[#f5bf2f]"
                        style={{ width: `${Math.round((row.stock / maxStock) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS & INVENTORY */}
      {tab === 'products' && (
        <div className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[740px]">
            <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/50">
              <tr>
                <th className="py-3 pr-4">Toy</th>
                <th className="py-3 pr-4">Brand</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Inventory</th>
                <th className="py-3 pr-4">Flags</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6b26a]/30">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-10 rounded-lg bg-[#fffaf0] border border-[#e3c78d]/60 shrink-0 overflow-hidden">
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="48px"
                          referrerPolicy="no-referrer"
                          className="object-contain p-0.5"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/product/${p.id}`}
                          className="font-bold text-[#2c1606] hover:text-[#9c5a08] block truncate"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-[#6a4423]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[#4a2b10]">{p.brand}</td>
                  <td className="py-3 pr-4 tabular-nums">
                    <span className="font-bold text-[#2c1606]">{formatPrice(p.price)}</span>{' '}
                    <span className="text-xs text-[#8d6b4a] line-through">
                      {formatPrice(p.originalPrice)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="inline-flex items-center rounded-full border border-[#d6b26a] bg-[#fffaf0]">
                      <button
                        type="button"
                        onClick={() => {
                          adjustStock(p.id, -1);
                          void pushAdminMutation('/api/supabase/admin/products', {
                            method: 'POST',
                            body: JSON.stringify({ action: 'adjustStock', id: p.id, delta: -1 }),
                          });
                        }}
                        aria-label={`Decrease stock for ${p.name}`}
                        className="w-7 h-7 flex items-center justify-center hover:text-[#9c5a08] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        className={`w-9 text-center text-xs font-extrabold tabular-nums ${
                          p.stock <= 10 ? 'text-[#b42318]' : 'text-[#2c1606]'
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          adjustStock(p.id, 1);
                          void pushAdminMutation('/api/supabase/admin/products', {
                            method: 'POST',
                            body: JSON.stringify({ action: 'adjustStock', id: p.id, delta: 1 }),
                          });
                        }}
                        aria-label={`Increase stock for ${p.name}`}
                        className="w-7 h-7 flex items-center justify-center hover:text-[#9c5a08] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#6a4423]">
                    {[
                      p.isBestSeller && 'Best',
                      p.isNewArrival && 'New',
                      p.isOnSale && 'Sale',
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Standard'}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        aria-label={`Edit ${p.name}`}
                        className="w-8 h-8 rounded-full bg-[#f3dfba] hover:bg-[#f5bf2f] flex items-center justify-center text-[#2c1606] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteProduct(p.id);
                          void pushAdminMutation(
                            `/api/supabase/admin/products?id=${encodeURIComponent(p.id)}`,
                            { method: 'DELETE' }
                          );
                        }}
                        aria-label={`Delete ${p.name}`}
                        className="w-8 h-8 rounded-full bg-[#fee7e5] hover:bg-[#fcc9c4] flex items-center justify-center text-[#b42318] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[740px]">
            <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/50">
              <tr>
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Items</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6b26a]/30">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-bold text-[#2c1606] tabular-nums">{o.id}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#2c1606]">{o.customerName}</p>
                    <p className="text-xs text-[#6a4423]">{o.customerEmail}</p>
                  </td>
                  <td className="py-3 pr-4 text-[#4a2b10]">
                    {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#4a2b10]">{o.paymentStatus}</td>
                  <td className="py-3 pr-4 font-bold text-[#2c1606] tabular-nums">
                    {formatPrice(o.total)}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={o.status}
                      aria-label={`Order status for ${o.id}`}
                      onChange={(e) => {
                        const nextStatus = e.target.value as OrderStatus;
                        updateOrderStatus(o.id, nextStatus);
                        void pushAdminMutation('/api/supabase/admin/orders', {
                          method: 'PATCH',
                          body: JSON.stringify({ orderId: o.id, status: nextStatus }),
                        });
                      }}
                      className="rounded-lg bg-[#fffaf0] border border-[#d6b26a] px-2.5 py-1.5 text-xs font-bold text-[#2c1606]"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/track-order?id=${encodeURIComponent(o.id)}`}
                      className="text-xs font-extrabold text-[#9c5a08] hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CUSTOMERS */}
      {tab === 'customers' && (
        <div className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/50">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 text-right">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6b26a]/30">
              {users.map((u) => {
                const uOrders = orders.filter(
                  (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase()
                );
                const spend = uOrders.reduce((s, o) => s + o.total, 0);
                return (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-bold text-[#2c1606]">{u.name}</td>
                    <td className="py-3 pr-4 text-[#4a2b10]">{u.email}</td>
                    <td className="py-3 pr-4 capitalize text-[#9c5a08] font-semibold">{u.role}</td>
                    <td className="py-3 pr-4 tabular-nums">{uOrders.length}</td>
                    <td className="py-3 text-right font-bold text-[#2c1606] tabular-nums">
                      {formatPrice(spend)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-3"
          >
            <h2 className="font-display text-xl font-bold text-[#2c1606]">Create Coupon</h2>
            <input
              required
              placeholder="CODE (e.g. PLAY25)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm uppercase font-bold text-[#2c1606]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponType}
                onChange={(e) => setCouponType(e.target.value as 'percent' | 'fixed')}
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm font-semibold text-[#2c1606]"
              >
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
              <input
                type="number"
                min={1}
                value={couponValue}
                onChange={(e) => setCouponValue(Number(e.target.value))}
                placeholder="Value"
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm font-bold text-[#2c1606] tabular-nums"
              />
            </div>
            <input
              type="number"
              min={0}
              value={couponMin}
              onChange={(e) => setCouponMin(Number(e.target.value))}
              placeholder="Minimum Order (₹)"
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums"
            />
            <input
              placeholder="Short description"
              value={couponDesc}
              onChange={(e) => setCouponDesc(e.target.value)}
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
            />
            <button type="submit" className="gold-btn w-full rounded-full py-2.5 text-sm font-extrabold cursor-pointer">
              Save Coupon
            </button>
          </form>

          <div className="lg:col-span-7 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#2c1606]">Active &amp; Saved Coupons</h2>
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fffaf0] border border-[#e3c78d]/70 p-4"
              >
                <div>
                  <p className="font-extrabold text-[#2c1606] tracking-wide">{c.code}</p>
                  <p className="text-xs text-[#6a4423]">
                    {c.description} · Min {formatPrice(c.minOrder)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...c, active: !c.active };
                      upsertCoupon(next);
                      void pushAdminMutation('/api/supabase/admin/coupons', {
                        method: 'POST',
                        body: JSON.stringify(next),
                      });
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      c.active
                        ? 'bg-[#e6f4ea] text-[#1f6b39]'
                        : 'bg-[#efe5d1] text-[#6a4423]'
                    }`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCoupon(c.code);
                      void pushAdminMutation(
                        `/api/supabase/admin/coupons?code=${encodeURIComponent(c.code)}`,
                        { method: 'DELETE' }
                      );
                    }}
                    aria-label={`Delete coupon ${c.code}`}
                    className="text-[#b42318] p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BACKEND / SUPABASE */}
      {tab === 'backend' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9c5a08]">
                  Server-Side Integration
                </p>
                <h2 className="font-display text-2xl font-bold text-[#2c1606] mt-0.5">
                  Supabase Backend Setup
                </h2>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap ${
                  supabaseConnected
                    ? 'bg-[#e6f4ea] text-[#1f6b39]'
                    : 'bg-[#efe5d1] text-[#6a4423]'
                }`}
              >
                {supabaseMode === 'service'
                  ? 'Connected · Full Access'
                  : supabaseMode === 'publishable'
                  ? 'Connected · Publishable Key'
                  : 'Secrets Pending'}
              </span>
            </div>

            <ol className="space-y-3 text-sm text-[#4a2b10]">
              <li className="rounded-xl bg-[#fffaf0] border border-[#e3c78d]/60 p-3.5">
                <p className="font-bold text-[#2c1606]">1. Create tables in Supabase</p>
                <p className="text-xs text-[#6a4423] mt-0.5">
                  Download the SQL schema below and run it once inside your Supabase project&apos;s SQL Editor.
                </p>
                <a
                  href="/vardora-supabase-schema.sql"
                  download="vardora-supabase-schema.sql"
                  className="inline-flex items-center gap-1.5 mt-2.5 text-xs font-extrabold text-[#9c5a08] hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download vardora-supabase-schema.sql
                </a>
              </li>
              <li className="rounded-xl bg-[#fffaf0] border border-[#e3c78d]/60 p-3.5">
                <p className="font-bold text-[#2c1606]">2. Add server secrets</p>
                <p className="text-xs text-[#6a4423] mt-0.5">
                  Open <strong>Settings → Secrets</strong> and add your Supabase credentials (never prefixed with <code>NEXT_PUBLIC_</code>):
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'SUPABASE_URL',
                    'SUPABASE_PROJECT_ID',
                    'SUPABASE_PUBLISHABLE_KEY',
                    'SUPABASE_SERVICE_ROLE_KEY',
                    'ADMIN_PASSCODE',
                  ].map((k) => (
                    <code
                      key={k}
                      className="rounded-md bg-[#f5e5c2] px-2 py-0.5 text-[11px] font-bold text-[#2c1606]"
                    >
                      {k}
                    </code>
                  ))}
                </div>
                <p className="text-[11px] text-[#6a4423] mt-2">
                  Publishable key enables catalog reads plus checkout orders, reviews, and contact form saves. Add <code>SUPABASE_SERVICE_ROLE_KEY</code> for user signups, saved addresses, order tracking, inventory updates, and Admin sync.
                </p>
              </li>
              <li className="rounded-xl bg-[#fffaf0] border border-[#e3c78d]/60 p-3.5">
                <p className="font-bold text-[#2c1606]">3. Seed &amp; sync live data</p>
                <p className="text-xs text-[#6a4423] mt-0.5">
                  Unlock the admin session on the right with your <code>ADMIN_PASSCODE</code> to push all {products.length} products, coupons, and live orders.
                </p>
              </li>
            </ol>
          </div>

          <div className="lg:col-span-6 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
            <div className="flex items-center gap-2 text-[#2c1606]">
              <Lock className="w-4 h-4 text-[#9c5a08]" />
              <h2 className="font-display text-xl font-bold">Admin Session Sync</h2>
            </div>
            <p className="text-xs text-[#6a4423]">
              Your passcode is held only in memory for this tab so admin edits (products, stock, order status, coupons) sync straight to Supabase.
            </p>

            <input
              type="password"
              value={adminPasscode}
              onChange={(e) => setAdminPasscode(e.target.value)}
              placeholder="Enter server ADMIN_PASSCODE"
              aria-label="Admin passcode"
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
            />

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={backendBusy}
                onClick={() => void handlePullFromBackend()}
                className="gold-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${backendBusy ? 'animate-spin' : ''}`} />
                {syncUnlocked ? 'Refresh Live Data' : 'Unlock & Load Data'}
              </button>
              <button
                type="button"
                disabled={backendBusy}
                onClick={() => void handleSeedBackend()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b26a] bg-[#fffaf0] px-5 py-2.5 text-xs font-extrabold text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                Seed Database ({products.length} Toys)
              </button>
            </div>

            {syncUnlocked && (
              <div className="flex items-center gap-2 rounded-xl bg-[#e6f4ea] px-3.5 py-2.5 text-xs font-bold text-[#1f6b39]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Live admin sync active for this session.</span>
              </div>
            )}

            {backendMessage && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                  backendMessage.tone === 'ok'
                    ? 'bg-[#e6f4ea] text-[#1f6b39]'
                    : 'bg-[#fee7e5] text-[#b42318]'
                }`}
              >
                {backendMessage.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {prodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#220e02]/70 p-4">
          <div className="cream-panel rounded-[24px] p-6 border border-[#d6b26a] w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-[#2c1606]">
                {form.id ? 'Edit Toy' : 'Add New Toy'}
              </h2>
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f3dfba] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#2c1606]" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Product Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                />
                <input
                  placeholder="Short Subtitle"
                  value={form.shortSubtitle}
                  onChange={(e) => setForm({ ...form, shortSubtitle: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                >
                  {BRANDS.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
                <select
                  value={form.ageGroup}
                  onChange={(e) => setForm({ ...form, ageGroup: e.target.value as AgeGroup })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                >
                  <option value="0-2 Years">0-2 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                  <option value="6-8 Years">6-8 Years</option>
                  <option value="9+ Years">9+ Years</option>
                </select>
                <select
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img.value} value={img.value}>Image: {img.label}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  placeholder="Sale Price"
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums"
                />
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                  placeholder="Original Price"
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums"
                />
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  placeholder="Stock Quantity"
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums"
                />
                <input
                  placeholder="SKU"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Product description..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <div className="flex flex-wrap gap-4 text-xs font-bold text-[#4a2b10]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    className="accent-[#d99514]"
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                    className="accent-[#d99514]"
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isOnSale}
                    onChange={(e) => setForm({ ...form, isOnSale: e.target.checked })}
                    className="accent-[#d99514]"
                  />
                  On Sale
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProdModalOpen(false)}
                  className="rounded-full px-4 py-2 text-xs font-bold text-[#6a4423] cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="gold-btn rounded-full px-6 py-2.5 text-xs font-extrabold cursor-pointer">
                  Save Toy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
