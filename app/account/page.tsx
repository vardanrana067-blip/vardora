'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPrice } from '@/lib/currency';

export default function AccountPage() {
  const {
    currentUser,
    addresses,
    orders,
    wishlist,
    login,
    register,
    loginAsDemo,
    logout,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const [tab, setTab] = useState<'orders' | 'addresses'>('orders');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthMsg(null);
    const res =
      mode === 'login'
        ? await login(email, password)
        : await register(name, email, password);
    if (!res.ok) setAuthMsg(res.message);
  }

  function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    saveAddress({
      label: addrLabel || 'Home',
      fullName: addrName || currentUser?.name || '',
      phone: addrPhone,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      postalCode: addrPostal,
      country: 'United States',
      isDefault: addresses.filter((a) => a.userId === currentUser?.id).length === 0,
    });
    setShowAddrForm(false);
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrPostal('');
  }

  if (!currentUser) {
    return (
      <div className="vardora-shell py-8">
        <div className="cream-panel rounded-[26px] p-6 sm:p-9 border border-[#e3c78d]/75 max-w-lg mx-auto space-y-5">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-[#f3dfba] flex items-center justify-center mx-auto mb-3">
              <UserIcon className="w-7 h-7 text-[#2c1606]" />
            </div>
            <h1 className="font-display text-3xl font-bold text-[#2c1606]">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-sm text-[#6a4423] mt-1">
              Track orders, save shipping addresses, and manage your toy wishlist.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[#efe0bf]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthMsg(null);
              }}
              className={`rounded-full py-2 text-sm font-bold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-[#2c1606] text-[#ffd859]' : 'text-[#4a2b10]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthMsg(null);
              }}
              className={`rounded-full py-2 text-sm font-bold transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-[#2c1606] text-[#ffd859]' : 'text-[#4a2b10]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#4a2b10] mb-1">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4a2b10] mb-1">Password</label>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
              />
            </div>
            {authMsg && (
              <p className="text-xs font-semibold text-[#b42318] bg-[#fee4e2] rounded-xl px-3 py-2">
                {authMsg}
              </p>
            )}
            <button type="submit" className="gold-btn w-full rounded-full py-3 text-sm font-extrabold cursor-pointer">
              {mode === 'login' ? 'Sign In' : 'Create My Account'}
            </button>
          </form>

          {/* Local Demo Accounts */}
          <div className="pt-4 border-t border-[#d6b26a]/45 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-center text-[#6a4423]">
              Quick Local Demo Access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => loginAsDemo('customer')}
                className="rounded-xl border border-[#d6b26a] bg-[#fffaf0] hover:bg-[#f5e5c2] py-2.5 px-3 text-xs font-bold text-[#2c1606] transition-colors cursor-pointer"
              >
                Demo Customer (Maya)
              </button>
              <button
                type="button"
                onClick={() => loginAsDemo('admin')}
                className="rounded-xl bg-[#2c1606] hover:bg-[#4a2606] py-2.5 px-3 text-xs font-bold text-[#ffd859] transition-colors cursor-pointer"
              >
                Demo Store Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const myOrders =
    currentUser.role === 'admin'
      ? orders
      : orders.filter(
          (o) =>
            o.userId === currentUser.id ||
            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
        );
  const myAddresses = addresses.filter((a) => a.userId === currentUser.id);

  return (
    <div className="vardora-shell py-4 space-y-5">
      {/* Header Profile Card */}
      <div className="cream-panel rounded-[24px] p-6 sm:p-8 border border-[#e3c78d]/75 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#2c1606] text-[#ffd859] font-display text-2xl font-bold flex items-center justify-center shrink-0">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1606]">
              {currentUser.name}
            </h1>
            <p className="text-sm text-[#6a4423]">
              {currentUser.email} · {currentUser.role === 'admin' ? 'Store Admin' : 'Customer'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#fffaf0] border border-[#d6b26a] px-4 py-2 text-xs font-bold text-[#2c1606] hover:bg-[#f5e5c2]"
          >
            <Heart className="w-3.5 h-3.5" />
            Wishlist ({wishlist.length})
          </Link>
          {currentUser.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2c1606] text-[#ffd859] px-4 py-2 text-xs font-bold hover:bg-[#4a2606]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d62818]/40 bg-[#fee7e5] text-[#b42318] px-4 py-2 text-xs font-bold hover:bg-[#fdd4d0] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-colors cursor-pointer ${
            tab === 'orders' ? 'gold-btn' : 'bg-[#3a1d04]/70 text-[#fff7e6] border border-[#f5bf2f]/30'
          }`}
        >
          <Package className="w-4 h-4" />
          My Orders ({myOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('addresses')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-colors cursor-pointer ${
            tab === 'addresses' ? 'gold-btn' : 'bg-[#3a1d04]/70 text-[#fff7e6] border border-[#f5bf2f]/30'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Shipping Addresses ({myAddresses.length})
        </button>
      </div>

      {tab === 'orders' ? (
        <div className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75">
          {myOrders.length === 0 ? (
            <div className="text-center py-10">
              <p className="font-display text-xl font-bold text-[#2c1606]">No orders yet</p>
              <p className="text-sm text-[#6a4423] mt-1">Once you place an order, you can track it right here.</p>
              <Link href="/shop" className="gold-btn mt-4 inline-block rounded-full px-5 py-2 text-sm font-bold">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-[#6a4423] border-b border-[#d6b26a]/50">
                  <tr>
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Items</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4 text-right">Total</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d6b26a]/30">
                  {myOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-4 font-bold text-[#2c1606] tabular-nums">{o.id}</td>
                      <td className="py-3 pr-4 text-[#563316] tabular-nums">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 text-[#563316]">{o.items.length} item(s)</td>
                      <td className="py-3 pr-4 font-semibold text-[#9c5a08]">{o.status}</td>
                      <td className="py-3 pr-4 text-right font-bold text-[#2c1606] tabular-nums">
                        {formatPrice(o.total)}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/track-order?id=${encodeURIComponent(o.id)}`}
                          className="text-xs font-extrabold text-[#9c5a08] hover:underline"
                        >
                          Track
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#2c1606]">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="gold-btn inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Address
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleSaveAddress} className="rounded-2xl bg-[#fffaf0] border border-[#d6b26a] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                placeholder="Label (Home, Grandma's)"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <input
                required
                placeholder="Full Name"
                value={addrName}
                onChange={(e) => setAddrName(e.target.value)}
                className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <input
                placeholder="Phone"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <input
                required
                placeholder="Street Address"
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <input
                required
                placeholder="City"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="State"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                />
                <input
                  required
                  placeholder="Postal Code"
                  value={addrPostal}
                  onChange={(e) => setAddrPostal(e.target.value)}
                  className="rounded-xl bg-white border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606]"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="rounded-full px-4 py-2 text-xs font-bold text-[#6a4423] cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="gold-btn rounded-full px-5 py-2 text-xs font-bold cursor-pointer">
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myAddresses.map((addr) => (
              <div key={addr.id} className="rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/75 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#9c5a08]">
                      {addr.label} {addr.isDefault ? '· Default' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#8d6b4a] hover:text-[#d62818] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="font-bold text-[#2c1606] mt-1">{addr.fullName}</p>
                  <p className="text-sm text-[#563316]">{addr.street}</p>
                  <p className="text-sm text-[#563316]">
                    {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                  {addr.phone && <p className="text-xs text-[#6a4423] mt-1">{addr.phone}</p>}
                </div>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id)}
                    className="self-start text-xs font-bold text-[#9c5a08] hover:underline cursor-pointer"
                  >
                    Set as default
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
