'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPrice } from '@/lib/currency';
import type { OrderItem, OrderStatus } from '@/lib/types';

interface TrackedOrder {
  id: string;
  status: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: string;
  total: number;
  destination: string;
  items: OrderItem[];
}

const STEPS: { status: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: 'Processing', label: 'Order Placed', icon: Clock },
  { status: 'Packed', label: 'Packed', icon: Package },
  { status: 'Shipped', label: 'Shipped', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function TrackOrderClient() {
  const searchParams = useSearchParams();
  const { orders, supabaseConnected } = useStore();
  const [queryId, setQueryId] = useState(searchParams.get('id') || '');
  const [searchedId, setSearchedId] = useState(searchParams.get('id') || 'VRD-1042');
  const [remoteState, setRemoteState] = useState<{
    id: string;
    order: TrackedOrder | null;
    notFound: boolean;
  } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const normalizedId = searchedId.trim().toUpperCase();
  const localFound = orders.find((o) => o.id.toUpperCase() === normalizedId);

  useEffect(() => {
    if (!supabaseConnected || !normalizedId) return;
    let active = true;
    const targetId = normalizedId;
    const controller = new AbortController();

    fetch(`/api/supabase/orders/track?id=${encodeURIComponent(targetId)}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 404) {
          setRemoteState({ id: targetId, order: null, notFound: true });
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as { configured?: boolean; order?: TrackedOrder | null };
        if (!active) return;
        if (data.configured && data.order) {
          setRemoteState({ id: targetId, order: data.order, notFound: false });
        }
      })
      .catch(() => {
        // Fall back smoothly to local order cache
      })
      .finally(() => {
        if (active) setLoadingId(null);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [supabaseConnected, normalizedId]);

  const loading = Boolean(supabaseConnected && normalizedId && loadingId === normalizedId);
  const matchedRemote = remoteState && remoteState.id === normalizedId ? remoteState : null;

  const found: TrackedOrder | null = matchedRemote?.order
    ? matchedRemote.order
    : !matchedRemote?.notFound && localFound
    ? {
        id: localFound.id,
        status: localFound.status,
        trackingNumber: localFound.trackingNumber,
        estimatedDelivery: localFound.estimatedDelivery,
        total: localFound.total,
        destination: `${localFound.shippingAddress.street}, ${localFound.shippingAddress.city}`,
        items: localFound.items,
      }
    : null;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const next = queryId.trim().toUpperCase();
    setSearchedId(next);
    if (supabaseConnected && next) setLoadingId(next);
  }

  const currentIdx = found ? STEPS.findIndex((s) => s.status === found.status) : -1;

  return (
    <div className="vardora-shell py-4 space-y-5">
      <section className="cream-panel rounded-[26px] p-6 sm:p-9 border border-[#e3c78d]/75 max-w-3xl mx-auto space-y-5">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#9c5a08]">
            Order Status
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606] mt-0.5">
            Track Your Order
          </h1>
          <p className="text-sm text-[#6a4423] mt-1">
            Enter your VARDORA Order ID below to check live packing and delivery progress.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-lg mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8d6b4a] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g. VRD-1042)"
              className="w-full rounded-full bg-[#fffaf0] border border-[#d6b26a] pl-9 pr-4 py-2.5 text-sm font-semibold text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
            />
          </div>
          <button type="submit" className="gold-btn rounded-full px-6 py-2.5 text-sm font-extrabold cursor-pointer">
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#6a4423]">
          <span>Try sample orders:</span>
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setQueryId(o.id);
                setSearchedId(o.id);
              }}
              className="px-2.5 py-1 rounded-full bg-[#fffaf0] border border-[#d6b26a]/70 font-bold text-[#2c1606] hover:bg-[#f5bf2f] transition-colors cursor-pointer tabular-nums"
            >
              {o.id}
            </button>
          ))}
        </div>

        {!found ? (
          <div className="rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/70 p-8 text-center">
            <p className="font-display text-lg font-bold text-[#2c1606]">
              {loading ? 'Searching Order...' : 'Order Not Found'}
            </p>
            {!loading && (
              <p className="text-sm text-[#6a4423] mt-1">
                We couldn&apos;t find &ldquo;{searchedId}&rdquo;. Double-check the ID or click one of the sample orders above.
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/75 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e3c78d]/50">
              <div>
                <p className="text-xs font-bold uppercase text-[#9c5a08]">Order {found.id}</p>
                <p className="text-lg font-bold text-[#2c1606]">
                  Status: {found.status}
                </p>
              </div>
              <div className="text-left sm:text-right text-xs text-[#6a4423]">
                <p>Tracking: <strong className="text-[#2c1606] tabular-nums">{found.trackingNumber}</strong></p>
                <p>Est. Delivery: <strong className="text-[#2c1606]">{found.estimatedDelivery}</strong></p>
              </div>
            </div>

            {found.status === 'Cancelled' ? (
              <div className="flex items-center gap-3 rounded-xl bg-[#fee7e5] p-4 text-sm font-bold text-[#b42318]">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>This order has been cancelled. Contact support if you have questions.</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STEPS.map(({ status, label, icon: Icon }, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div
                      key={status}
                      className={`rounded-xl p-3 text-center border ${
                        done
                          ? 'bg-[#fff2cf] border-[#d99514] text-[#2c1606]'
                          : 'bg-[#fcf6ea] border-[#e3c78d]/50 text-[#9c8164]'
                      }`}
                    >
                      <Icon className={`w-6 h-6 mx-auto mb-1.5 ${done ? 'text-[#9c5a08]' : 'text-[#bda486]'}`} />
                      <p className="text-xs font-bold">{label}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-[#e3c78d]/50">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6a4423]">
                Items in Parcel
              </p>
              {found.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="relative w-12 h-10 rounded-lg bg-[#fcf2dc] shrink-0 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      referrerPolicy="no-referrer"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.productId}`}
                      className="text-sm font-bold text-[#2c1606] hover:text-[#9c5a08] truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#6a4423]">Qty {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-[#2c1606] tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#e3c78d]/50 text-sm">
                <span className="text-[#6a4423]">
                  Ship to: <strong className="text-[#2c1606]">{found.destination}</strong>
                </span>
                <span className="font-extrabold text-[#2c1606] tabular-nums">
                  Total {formatPrice(found.total)}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
