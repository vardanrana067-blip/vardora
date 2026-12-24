'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/seed-data';
import { formatPrice } from '@/lib/currency';
import { useStore } from '@/lib/store-context';
import type { OrderStatus } from '@/lib/types';

interface ShiftTask {
  id: string;
  label: string;
  detail: string;
}

const SHIFT_TASKS: ShiftTask[] = [
  {
    id: 'task-dispatch',
    label: 'Verify 2:00 PM same-day dispatch orders',
    detail: 'Ensure all Processing orders have confirmed shipping labels and sturdy kraft boxes.',
  },
  {
    id: 'task-giftwrap',
    label: 'Inspect gift-ready plush & wooden toy seals',
    detail: 'Check stitching, corners, and safety tags before sealing parcels.',
  },
  {
    id: 'task-lowstock',
    label: 'Flag low-stock SKUs (≤ 15 units)',
    detail: 'Review inventory alerts below and notify Admin for restock purchase orders.',
  },
  {
    id: 'task-returns',
    label: 'Process 30-day return checks',
    detail: 'Inspect returned items for unopened packaging before restoring stock.',
  },
];

const TASK_STORAGE_KEY = 'vardora_employee_checklist_v1';
const STATUS_OPTIONS: OrderStatus[] = ['Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getCompletedSnapshot(): string {
  try {
    return window.localStorage.getItem(TASK_STORAGE_KEY) || '[]';
  } catch {
    return '[]';
  }
}

export default function EmployeePortalPage() {
  const { products, orders, adjustStock, updateOrderStatus, notify } = useStore();

  const [tab, setTab] = useState<'fulfillment' | 'inventory' | 'checklist'>('fulfillment');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  const rawCompleted = useSyncExternalStore(
    subscribeStorage,
    getCompletedSnapshot,
    () => '[]'
  );
  const completedTaskIds = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(rawCompleted);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawCompleted]);

  function toggleTask(id: string) {
    const next = completedTaskIds.includes(id)
      ? completedTaskIds.filter((item) => item !== id)
      : [...completedTaskIds, id];
    try {
      window.localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('storage'));
    } catch {
      notify('Could not save checklist state locally.', 'error');
    }
  }

  function resetChecklist() {
    try {
      window.localStorage.setItem(TASK_STORAGE_KEY, '[]');
      window.dispatchEvent(new Event('storage'));
      notify('Shift checklist reset for the next shift.', 'gold');
    } catch {
      notify('Could not reset checklist.', 'error');
    }
  }

  const metrics = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Processing').length;
    const activeDispatch = orders.filter(
      (o) => o.status === 'Packed' || o.status === 'Shipped'
    ).length;
    const lowStockCount = products.filter((p) => p.stock <= 15).length;
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    return { pending, activeDispatch, lowStockCount, totalUnits };
  }, [orders, products]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (onlyLowStock && p.stock > 15) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, onlyLowStock]);

  function getCategoryName(slug: string) {
    return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
  }

  function statusBadgeClasses(status: OrderStatus) {
    switch (status) {
      case 'Processing':
        return 'bg-[#fef0c7] text-[#93370d] border-[#f5bf2f]/60';
      case 'Packed':
        return 'bg-[#e0f2fe] text-[#0c4a6e] border-[#7dd3fc]';
      case 'Shipped':
        return 'bg-[#ede9fe] text-[#4c1d95] border-[#c4b5fd]';
      case 'Delivered':
        return 'bg-[#dcfce7] text-[#166534] border-[#86efac]';
      case 'Cancelled':
        return 'bg-[#fee4e2] text-[#912018] border-[#fca5a5]';
    }
  }

  return (
    <div className="vardora-shell py-4 space-y-5">
      {/* Header */}
      <div className="cream-panel rounded-[24px] p-5 sm:p-7 border border-[#e3c78d]/75 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#9c5a08]">
            VARDORA Staff Operations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606]">
            Employee Portal
          </h1>
          <p className="text-sm text-[#6a4423] mt-0.5">
            Pack customer orders, update toy stock levels, and track your daily shift tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/track-order"
            className="rounded-full border border-[#d6b26a] bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#2c1606] hover:bg-[#f5e5c2]"
          >
            Track Order Lookup
          </Link>
          <Link
            href="/admin"
            className="gold-btn rounded-full px-5 py-2.5 text-xs font-extrabold"
          >
            Go to Admin
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Pending Packing',
            val: String(metrics.pending),
            icon: Clock,
            sub: 'Orders awaiting pickup',
          },
          {
            label: 'Packed & In Transit',
            val: String(metrics.activeDispatch),
            icon: Truck,
            sub: 'Active dispatches',
          },
          {
            label: 'Low Stock Alerts',
            val: String(metrics.lowStockCount),
            icon: AlertTriangle,
            sub: 'Toys with ≤ 15 units',
          },
          {
            label: 'Shift Checklist',
            val: `${completedTaskIds.length}/${SHIFT_TASKS.length}`,
            icon: ClipboardCheck,
            sub: 'Completed today',
          },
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'fulfillment', label: `Order Fulfillment (${orders.length})`, icon: ShoppingBag },
          { id: 'inventory', label: `Stock Lookup (${products.length})`, icon: Box },
          {
            id: 'checklist',
            label: `Shift Checklist (${completedTaskIds.length}/${SHIFT_TASKS.length})`,
            icon: PackageCheck,
          },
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

      {/* ORDER FULFILLMENT TAB */}
      {tab === 'fulfillment' && (
        <section className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#2c1606]">
              Order Fulfillment Queue
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', ...STATUS_OPTIONS] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#2c1606] text-[#ffd859] border-[#2c1606]'
                      : 'bg-[#fffaf0] text-[#4a2b10] border-[#d6b26a]/70 hover:bg-[#f5e5c2]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-sm text-[#6a4423] py-8 text-center">
              No orders currently in <strong>{statusFilter}</strong> status.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-[18px] bg-[#fffaf0] border border-[#e3c78d]/75 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#2c1606]">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClasses(order.status)}`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs font-semibold text-[#6a4423]">
                        {order.trackingNumber}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#2c1606]">
                      {order.customerName}{' '}
                      <span className="font-normal text-[#6a4423]">
                        — {order.shippingAddress.city}, {order.shippingAddress.state} (
                        {order.shippingAddress.postalCode})
                      </span>
                    </p>
                    <p className="text-xs text-[#6a4423]">
                      {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="font-display text-lg font-bold text-[#2c1606] tabular-nums">
                        {formatPrice(order.total)}
                      </p>
                      <p className="text-[11px] font-semibold text-[#6a4423]">
                        {order.paymentStatus}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Update status for order ${order.id}`}
                      className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-xs font-bold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514] cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* INVENTORY LOOKUP TAB */}
      {tab === 'inventory' && (
        <section className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#2c1606]">
              Inventory Lookup &amp; Quick Stock Update
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9c5a08] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SKU, toy, brand..."
                  className="rounded-full bg-[#fffaf0] border border-[#d6b26a] pl-9 pr-4 py-1.5 text-xs font-medium text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514] w-56"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="rounded-full bg-[#fffaf0] border border-[#d6b26a] px-3 py-1.5 text-xs font-bold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514] cursor-pointer"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setOnlyLowStock((prev) => !prev)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                  onlyLowStock
                    ? 'bg-[#b42318] text-white border-[#b42318]'
                    : 'bg-[#fffaf0] text-[#4a2b10] border-[#d6b26a] hover:bg-[#f5e5c2]'
                }`}
              >
                Low Stock Only
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[680px]">
              <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/45">
                <tr>
                  <th className="py-2.5 pr-3">Toy</th>
                  <th className="py-2.5 pr-3">SKU</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3 text-right">Price</th>
                  <th className="py-2.5 text-right">Stock Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6b26a]/30">
                {filteredProducts.map((p) => {
                  const isLow = p.stock <= 15;
                  return (
                    <tr key={p.id} className="hover:bg-[#fffaf0]/60">
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#fdf0d5] border border-[#e3c78d]/70 shrink-0">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="44px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <Link
                              href={`/product/${p.id}`}
                              className="font-bold text-[#2c1606] hover:text-[#9c5a08] hover:underline"
                            >
                              {p.name}
                            </Link>
                            <p className="text-xs text-[#6a4423]">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-xs font-mono font-semibold text-[#4a2b10]">
                        {p.sku}
                      </td>
                      <td className="py-2.5 pr-3 text-xs font-semibold text-[#6a4423]">
                        {getCategoryName(p.category)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-bold text-[#2c1606] tabular-nums">
                        {formatPrice(p.price)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, -1)}
                            aria-label={`Decrease stock for ${p.name}`}
                            className="w-7 h-7 rounded-full border border-[#d6b26a] bg-[#fffaf0] flex items-center justify-center text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className={`min-w-[3rem] text-center font-bold tabular-nums text-xs ${
                              isLow ? 'text-[#b42318]' : 'text-[#2c1606]'
                            }`}
                          >
                            {p.stock} pcs
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 1)}
                            aria-label={`Increase stock for ${p.name}`}
                            className="w-7 h-7 rounded-full border border-[#d6b26a] bg-[#fffaf0] flex items-center justify-center text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 5)}
                            className="rounded-full bg-[#ecd5a7] px-2.5 py-1 text-[11px] font-bold text-[#2c1606] hover:bg-[#f5bf2f] cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredProducts.length === 0 && (
              <p className="text-sm text-[#6a4423] py-8 text-center">
                No toys matched your search filters.
              </p>
            )}
          </div>
        </section>
      )}

      {/* SHIFT CHECKLIST TAB */}
      {tab === 'checklist' && (
        <section className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#2c1606]">
                Daily Store &amp; Packing Checklist
              </h2>
              <p className="text-xs text-[#6a4423] mt-0.5">
                Tick tasks as your team completes them for the current shift.
              </p>
            </div>
            <button
              type="button"
              onClick={resetChecklist}
              className="rounded-full border border-[#d6b26a] bg-[#fffaf0] px-4 py-1.5 text-xs font-bold text-[#2c1606] hover:bg-[#f5e5c2] cursor-pointer"
            >
              Reset Checklist
            </button>
          </div>

          <div className="space-y-2.5">
            {SHIFT_TASKS.map((task) => {
              const done = completedTaskIds.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className={`w-full text-left rounded-[16px] border p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#dcfce7]/65 border-[#86efac]'
                      : 'bg-[#fffaf0] border-[#e3c78d]/75 hover:bg-[#f5e5c2]/60'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      done ? 'text-[#15803d]' : 'text-[#c9a96e]'
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        done ? 'text-[#166534] line-through' : 'text-[#2c1606]'
                      }`}
                    >
                      {task.label}
                    </p>
                    <p className="text-xs text-[#6a4423] mt-0.5">{task.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
