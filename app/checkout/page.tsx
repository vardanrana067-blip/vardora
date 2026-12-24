'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Tag,
  Truck,
  Wallet,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPrice } from '@/lib/currency';
import type { Order, PaymentMethod } from '@/lib/types';

export default function CheckoutPage() {
  const {
    cart,
    products,
    currentUser,
    addresses,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTotal,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    saveAddress,
    placeOrder,
  } = useStore();

  const userAddresses = useMemo(
    () => addresses.filter((a) => a.userId === (currentUser?.id ?? 'guest') || a.userId === 'demo-customer'),
    [addresses, currentUser]
  );

  const defaultAddr = userAddresses.find((a) => a.isDefault) || userAddresses[0];

  const [selectedAddrId, setSelectedAddrId] = useState<string>(defaultAddr?.id || 'new');
  const [customerName, setCustomerName] = useState(currentUser?.name || defaultAddr?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || '');
  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateVal, setStateVal] = useState(defaultAddr?.state || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [country, setCountry] = useState(defaultAddr?.country || 'United States');
  const [saveToBook, setSaveToBook] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const detailedItems = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.productId);
      return product ? { ...c, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  function selectSavedAddress(id: string) {
    setSelectedAddrId(id);
    if (id === 'new') return;
    const found = userAddresses.find((a) => a.id === id);
    if (found) {
      setCustomerName(found.fullName);
      setPhone(found.phone);
      setLabel(found.label);
      setStreet(found.street);
      setCity(found.city);
      setStateVal(found.state);
      setPostalCode(found.postalCode);
      setCountry(found.country);
    }
  }

  function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  }

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim() || !customerEmail.trim() || !street.trim() || !city.trim() || !postalCode.trim()) {
      setFormError('Please fill out your name, email, and full shipping address.');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setFormError('Please enter valid demo card details (any 12–16 digits, expiry, and 3-digit CVC).');
        return;
      }
    }

    if (saveToBook && selectedAddrId === 'new') {
      saveAddress({
        label: label || 'Home',
        fullName: customerName.trim(),
        phone: phone.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateVal.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'United States',
        isDefault: userAddresses.length === 0,
      });
    }

    const res = placeOrder({
      customerName,
      customerEmail,
      paymentMethod,
      shippingAddress: {
        label: label || 'Home',
        fullName: customerName.trim(),
        phone: phone.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateVal.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'United States',
      },
    });

    if (!res.ok || !res.order) {
      setFormError(res.message || 'Could not place order.');
      return;
    }

    setConfirmedOrder(res.order);
  }

  if (confirmedOrder) {
    return (
      <div className="vardora-shell py-10">
        <div className="cream-panel rounded-[26px] p-8 sm:p-12 border border-[#e3c78d]/75 max-w-2xl mx-auto text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#e6f4ea] text-[#1f6b39] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#1f6b39]">
            Order Confirmed
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606]">
            Thank You, {confirmedOrder.customerName}!
          </h1>
          <p className="text-sm text-[#563316]">
            Your order <strong className="text-[#2c1606] tabular-nums">{confirmedOrder.id}</strong> is now being prepared. Estimated delivery: <strong>{confirmedOrder.estimatedDelivery}</strong>.
          </p>

          <div className="rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/70 p-4 text-left text-sm space-y-2 mt-4">
            <div className="flex justify-between">
              <span className="text-[#6a4423]">Order ID</span>
              <span className="font-bold text-[#2c1606] tabular-nums">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a4423]">Tracking Number</span>
              <span className="font-semibold text-[#2c1606] tabular-nums">{confirmedOrder.trackingNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a4423]">Payment</span>
              <span className="font-semibold text-[#2c1606]">{confirmedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#e3c78d]/50 text-base font-extrabold text-[#2c1606]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href={`/track-order?id=${encodeURIComponent(confirmedOrder.id)}`}
              className="gold-btn rounded-full px-6 py-2.5 text-sm font-extrabold"
            >
              Track This Order
            </Link>
            <Link
              href="/shop"
              className="rounded-full px-6 py-2.5 text-sm font-bold bg-[#2c1606] text-[#ffd859] hover:bg-[#4a2606]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="vardora-shell py-12">
        <div className="cream-panel rounded-[26px] p-12 text-center border border-[#e3c78d]/75 max-w-xl mx-auto">
          <Package className="w-12 h-12 text-[#9c5a08] mx-auto mb-3" />
          <h1 className="font-display text-3xl font-bold text-[#2c1606]">Your Cart is Empty</h1>
          <p className="text-sm text-[#6a4423] mt-1">Add a few favorite toys before heading to checkout.</p>
          <Link href="/shop" className="gold-btn mt-5 inline-block rounded-full px-6 py-2.5 text-sm font-bold">
            Shop Toys
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="vardora-shell py-4 space-y-5">
      <div className="cream-panel rounded-[24px] p-5 sm:p-7 border border-[#e3c78d]/75">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#9c5a08]">
          Secure Checkout
        </p>
        <h1 className="font-display text-3xl font-bold text-[#2c1606] mt-0.5">
          Complete Your Order
        </h1>
      </div>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Address & Payment */}
        <div className="lg:col-span-7 space-y-5">
          {/* Shipping Address */}
          <section className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#9c5a08]" />
              <h2 className="font-display text-xl font-bold text-[#2c1606]">Shipping Address</h2>
            </div>

            {userAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {userAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr.id)}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      selectedAddrId === addr.id
                        ? 'bg-[#fff2cf] border-[#d99514] ring-1 ring-[#d99514]'
                        : 'bg-[#fffaf0] border-[#e3c78d]/70 hover:border-[#b98b34]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#9c5a08]">{addr.label}</p>
                    <p className="text-sm font-bold text-[#2c1606]">{addr.fullName}</p>
                    <p className="text-xs text-[#6a4423]">
                      {addr.street}, {addr.city} {addr.postalCode}
                    </p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => selectSavedAddress('new')}
                  className={`text-left p-3 rounded-xl border border-dashed transition-colors cursor-pointer ${
                    selectedAddrId === 'new'
                      ? 'bg-[#fff2cf] border-[#d99514]'
                      : 'bg-[#fffaf0] border-[#c99e57] hover:bg-[#f5e5c2]/60'
                  }`}
                >
                  <p className="text-sm font-bold text-[#2c1606]">+ Use a new address</p>
                  <p className="text-xs text-[#6a4423]">Save for faster future checkouts</p>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Address Label</label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Home / Office"
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">Street Address *</label>
                <input
                  required
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4a2b10] mb-1">City *</label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#4a2b10] mb-1">State</label>
                  <input
                    type="text"
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4a2b10] mb-1">Postal Code *</label>
                  <input
                    required
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4a2b10] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveToBook}
                    onChange={(e) => setSaveToBook(e.target.checked)}
                    className="accent-[#d99514]"
                  />
                  <span>Save this address to my account book</span>
                </label>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#9c5a08]" />
                <h2 className="font-display text-xl font-bold text-[#2c1606]">Payment Method</h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1f6b39]">
                <Lock className="w-3.5 h-3.5" />
                Demo Checkout
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'card' as const, label: 'Card (Visa / MC)', icon: CreditCard },
                { id: 'paypal' as const, label: 'PayPal', icon: Wallet },
                { id: 'cod' as const, label: 'Cash on Delivery', icon: Truck },
              ].map(({ id, label: lbl, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    paymentMethod === id
                      ? 'bg-[#2c1606] text-[#ffd859] border-[#2c1606]'
                      : 'bg-[#fffaf0] text-[#2c1606] border-[#d6b26a] hover:bg-[#f5e5c2]/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{lbl}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#4a2b10] mb-1">Card Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4a2b10] mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4a2b10] mb-1">CVC</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="123"
                    className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3 py-2 text-sm text-[#2c1606] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                </div>
              </div>
            )}

            <p className="text-[11.5px] text-[#6a4423] bg-[#f4e3c0]/70 rounded-xl p-3">
              <strong>Note:</strong> This is a local demo storefront checkout. No real payment is charged and card details are never transmitted or stored.
            </p>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 cream-panel rounded-[22px] p-5 sm:p-6 border border-[#e3c78d]/75 space-y-4 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-bold text-[#2c1606]">Order Summary</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {detailedItems.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3">
                <div className="relative w-14 h-12 rounded-lg bg-[#fffaf0] border border-[#e3c78d]/70 shrink-0 overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="56px"
                    referrerPolicy="no-referrer"
                    className="object-contain p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#2c1606] truncate">{product.name}</p>
                  <p className="text-xs text-[#6a4423]">Qty {quantity}</p>
                </div>
                <span className="text-sm font-bold text-[#2c1606] tabular-nums">
                  {formatPrice(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="pt-3 border-t border-[#d6b26a]/45">
            {appliedCouponCode ? (
              <div className="flex items-center justify-between rounded-xl bg-[#e6f4ea] px-3 py-2 text-xs font-bold text-[#1f6b39]">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {appliedCouponCode} Applied
                </span>
                <button type="button" onClick={removeCoupon} className="underline cursor-pointer">
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (TOYS / VARDORA20)"
                    className="flex-1 rounded-full bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2 text-xs text-[#2c1606] focus:outline-none focus:ring-2 focus:ring-[#d99514]"
                  />
                  <button
                    type="button"
                    onClick={handleCouponSubmit}
                    className="rounded-full bg-[#2c1606] text-[#ffd859] px-4 py-2 text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-[11px] font-semibold px-2 ${couponMsg.ok ? 'text-[#1f6b39]' : 'text-[#b42318]'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-2 text-sm text-[#4a2b10] pt-2 border-t border-[#d6b26a]/45">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold tabular-nums">{formatPrice(cartSubtotal)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-[#1f6b39] font-semibold">
                <span>Coupon Discount</span>
                <span className="tabular-nums">−{formatPrice(cartDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-semibold tabular-nums">
                {cartShipping === 0 ? 'FREE' : formatPrice(cartShipping)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#d6b26a]/55 text-lg font-extrabold text-[#2c1606]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-semibold text-[#b42318] bg-[#fee4e2] rounded-xl px-3 py-2">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="gold-btn w-full rounded-full py-3.5 text-sm font-extrabold tracking-wide cursor-pointer"
          >
            PLACE ORDER · {formatPrice(cartTotal)}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#6a4423]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1f6b39]" />
            30-Day Easy Returns &amp; Buyer Protection
          </p>
        </aside>
      </form>
    </div>
  );
}
