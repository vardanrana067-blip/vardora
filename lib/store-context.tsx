'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  INITIAL_ADDRESSES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  STANDARD_SHIPPING_FEE,
} from './seed-data';
import { formatPrice } from './currency';
import { generateSalt, hashPassword, verifyPassword } from './crypto';
import type {
  Address,
  CartItem,
  ContactSubmission,
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  ToastMessage,
  User,
} from './types';

const STORAGE_KEYS = {
  products: 'vardora_products_inr_v10',
  cart: 'vardora_cart_inr_v2',
  wishlist: 'vardora_wishlist_v1',
  users: 'vardora_users_v1',
  currentUserId: 'vardora_current_user_v1',
  addresses: 'vardora_addresses_inr_v2',
  orders: 'vardora_orders_inr_v3',
  coupons: 'vardora_coupons_inr_v2',
  reviews: 'vardora_reviews_v1',
  contacts: 'vardora_contacts_v1',
  appliedCoupon: 'vardora_applied_coupon_inr_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  users: User[];
  currentUser: User | null;
  addresses: Address[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  appliedCouponCode: string | null;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toasts: ToastMessage[];
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartShipping: number;
  cartTotal: number;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  loginAsDemo: (role: 'customer' | 'admin') => Promise<void>;
  logout: () => void;
  saveAddress: (address: Omit<Address, 'id' | 'userId'> & { id?: string }) => Address;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  placeOrder: (params: {
    shippingAddress: Omit<Address, 'id' | 'userId' | 'isDefault'>;
    customerName: string;
    customerEmail: string;
    paymentMethod: PaymentMethod;
  }) => { ok: boolean; order?: Order; message?: string };
  addReview: (review: { productId: string; author: string; rating: number; title: string; comment: string }) => void;
  submitContact: (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => void;
  // Admin actions
  supabaseConnected: boolean;
  supabaseMode: 'none' | 'publishable' | 'service';
  refreshCatalog: () => Promise<boolean>;
  replaceOrdersFromServer: (orders: Order[]) => void;
  upsertProduct: (product: Omit<Product, 'id'> & { id?: string }) => Product;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  upsertCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

async function buildInitialDemoUsers(): Promise<User[]> {
  const customerSalt = 'vrd-demo-cust-01';
  const adminSalt = 'vrd-demo-adm-01';
  const [customerHash, adminHash] = await Promise.all([
    hashPassword('demo1234', customerSalt),
    hashPassword('admin1234', adminSalt),
  ]);
  return [
    {
      id: 'demo-customer',
      name: 'Maya Patel',
      email: 'maya@example.com',
      role: 'customer',
      salt: customerSalt,
      passwordHash: customerHash,
      createdAt: '2026-09-12T10:00:00.000Z',
      phone: '+1 555-0148',
    },
    {
      id: 'demo-admin',
      name: 'Vardora Manager',
      email: 'admin@vardora.shop',
      role: 'admin',
      salt: adminSalt,
      passwordHash: adminHash,
      createdAt: '2026-08-01T08:00:00.000Z',
      phone: '+1 555-0100',
    },
  ];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [supabaseMode, setSupabaseMode] = useState<'none' | 'publishable' | 'service'>('none');

  useEffect(() => {
    let active = true;
    (async () => {
      const storedProducts = readStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
      const storedCart = readStorage<CartItem[]>(STORAGE_KEYS.cart, []);
      const storedWishlist = readStorage<string[]>(STORAGE_KEYS.wishlist, []);
      let storedUsers = readStorage<User[]>(STORAGE_KEYS.users, []);
      if (storedUsers.length === 0) {
        storedUsers = await buildInitialDemoUsers();
        writeStorage(STORAGE_KEYS.users, storedUsers);
      }
      const storedCurrent = readStorage<string | null>(STORAGE_KEYS.currentUserId, null);
      const storedAddresses = readStorage<Address[]>(STORAGE_KEYS.addresses, INITIAL_ADDRESSES);
      const storedOrders = readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS);
      const storedCoupons = readStorage<Coupon[]>(STORAGE_KEYS.coupons, INITIAL_COUPONS);
      const storedReviews = readStorage<Review[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS);
      const storedContacts = readStorage<ContactSubmission[]>(STORAGE_KEYS.contacts, []);
      const storedCoupon = readStorage<string | null>(STORAGE_KEYS.appliedCoupon, null);

      if (!active) return;
      setProducts(storedProducts.length ? storedProducts : INITIAL_PRODUCTS);
      setCart(storedCart);
      setWishlist(storedWishlist);
      setUsers(storedUsers);
      setCurrentUserId(storedCurrent);
      setAddresses(storedAddresses);
      setOrders(storedOrders);
      setCoupons(storedCoupons);
      setReviews(storedReviews);
      setContacts(storedContacts);
      setAppliedCouponCode(storedCoupon);
      setHydrated(true);

      // Hydrate live catalog from server-side Supabase proxy when configured
      try {
        const res = await fetch('/api/supabase/catalog', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            configured?: boolean;
            mode?: 'none' | 'publishable' | 'service';
            products?: Product[];
            coupons?: Coupon[];
            reviews?: Review[];
          };
          if (!active) return;
          if (data.configured) {
            setSupabaseConnected(true);
            setSupabaseMode(data.mode === 'service' ? 'service' : 'publishable');
            if (Array.isArray(data.products) && data.products.length > 0) {
              setProducts(data.products);
            }
            if (Array.isArray(data.coupons) && data.coupons.length > 0) {
              setCoupons(data.coupons);
            }
            if (Array.isArray(data.reviews) && data.reviews.length > 0) {
              setReviews(data.reviews);
            }
          }
        }
      } catch {
        // Keep local storefront state gracefully when backend DB is not configured yet
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.products, products);
  }, [hydrated, products]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [hydrated, cart]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [hydrated, wishlist]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.users, users);
  }, [hydrated, users]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.currentUserId, currentUserId);
  }, [hydrated, currentUserId]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.addresses, addresses);
  }, [hydrated, addresses]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [hydrated, orders]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.coupons, coupons);
  }, [hydrated, coupons]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.reviews, reviews);
  }, [hydrated, reviews]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.contacts, contacts);
  }, [hydrated, contacts]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.appliedCoupon, appliedCouponCode);
  }, [hydrated, appliedCouponCode]);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'gold') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  const activeCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    const found = coupons.find(
      (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active
    );
    if (!found || cartSubtotal < found.minOrder) return null;
    return found;
  }, [appliedCouponCode, coupons, cartSubtotal]);

  const cartDiscount = useMemo(() => {
    if (!activeCoupon || cartSubtotal === 0) return 0;
    const raw =
      activeCoupon.type === 'percent'
        ? (cartSubtotal * activeCoupon.value) / 100
        : activeCoupon.value;
    return Math.min(Math.round(raw), cartSubtotal);
  }, [activeCoupon, cartSubtotal]);

  const cartShipping = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartSubtotal]);

  const cartTotal = useMemo(() => {
    return Math.max(0, Math.round(cartSubtotal - cartDiscount + cartShipping));
  }, [cartSubtotal, cartDiscount, cartShipping]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        notify(`${product.name} is currently out of stock`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, product.stock);
          return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
        }
        return [...prev, { productId, quantity: Math.min(quantity, product.stock) }];
      });
      notify(`Added ${product.name} to your cart`, 'success');
      if (openDrawer) setCartOpen(true);
    },
    [products, notify]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      const maxQty = product ? product.stock : 99;
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.min(quantity, maxQty) } : i
        )
      );
    },
    [products]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) notify(`Removed ${product.name} from wishlist`);
          return prev.filter((id) => id !== productId);
        }
        if (product) notify(`Saved ${product.name} to wishlist`, 'success');
        return [...prev, productId];
      });
    },
    [products, notify]
  );

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Enter a coupon code.' };
      const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
      if (!found) return { ok: false, message: 'Invalid or expired coupon code.' };
      if (cartSubtotal < found.minOrder) {
        return {
          ok: false,
          message: `Add ${formatPrice(found.minOrder - cartSubtotal)} more to use ${found.code}.`,
        };
      }
      setAppliedCouponCode(found.code);
      notify(`Coupon ${found.code} applied!`, 'success');
      return { ok: true, message: `${found.description} applied.` };
    },
    [coupons, cartSubtotal, notify]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim() || !cleanEmail || password.length < 6) {
        return { ok: false, message: 'Please enter a valid name, email, and 6+ character password.' };
      }
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, message: 'An account with this email already exists.' };
      }
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        role: 'customer',
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      if (supabaseMode === 'service') {
        fetch('/api/supabase/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            password,
          }),
        })
          .then(async (res) => {
            if (!res.ok && res.status !== 503 && res.status !== 409) {
              notify('Account saved locally — backend sync pending.', 'gold');
            }
          })
          .catch(() => {
            // Local account remains active
          });
      }
      notify(`Welcome to VARDORA, ${newUser.name}!`, 'success');
      return { ok: true, message: 'Account created successfully.' };
    },
    [users, supabaseMode, notify]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!found) {
        return { ok: false, message: 'No account found with that email.' };
      }
      const valid = await verifyPassword(password, found.salt, found.passwordHash);
      if (!valid) {
        return { ok: false, message: 'Incorrect password. Please try again.' };
      }
      setCurrentUserId(found.id);
      notify(`Welcome back, ${found.name}!`, 'success');
      return { ok: true, message: 'Signed in successfully.' };
    },
    [users, notify]
  );

  const loginAsDemo = useCallback(
    async (role: 'customer' | 'admin') => {
      let pool = users;
      if (pool.length === 0) {
        pool = await buildInitialDemoUsers();
        setUsers(pool);
      }
      const target = pool.find((u) => u.role === role);
      if (target) {
        setCurrentUserId(target.id);
        notify(`Signed in as ${target.name}`, 'success');
      }
    },
    [users, notify]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    notify('You have signed out.');
  }, [notify]);

  const saveAddress = useCallback(
    (input: Omit<Address, 'id' | 'userId'> & { id?: string }) => {
      const ownerId = currentUser?.id ?? 'guest';
      const existingId = input.id;
      const saved: Address = {
        ...input,
        id: existingId ?? `addr-${Date.now()}`,
        userId: ownerId,
      };
      setAddresses((prev) => {
        let next = prev.map((a) =>
          saved.isDefault && a.userId === ownerId ? { ...a, isDefault: false } : a
        );
        if (existingId && next.some((a) => a.id === existingId)) {
          next = next.map((a) => (a.id === existingId ? saved : a));
        } else {
          next = [...next, saved];
        }
        return next;
      });
      if (supabaseMode === 'service') {
        fetch('/api/supabase/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(saved),
        })
          .then(async (res) => {
            if (!res.ok && res.status !== 503) {
              notify('Address saved locally — backend sync pending.', 'gold');
            }
          })
          .catch(() => {
            // Local address remains saved
          });
      }
      notify('Shipping address saved', 'success');
      return saved;
    },
    [currentUser, supabaseMode, notify]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify('Address removed');
    },
    [notify]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      const target = addresses.find((a) => a.id === id);
      if (!target) return;
      setAddresses((prev) =>
        prev.map((a) =>
          a.userId === target.userId ? { ...a, isDefault: a.id === id } : a
        )
      );
      notify('Default shipping address updated', 'success');
    },
    [addresses, notify]
  );

  const placeOrder = useCallback(
    ({
      shippingAddress,
      customerName,
      customerEmail,
      paymentMethod,
    }: {
      shippingAddress: Omit<Address, 'id' | 'userId' | 'isDefault'>;
      customerName: string;
      customerEmail: string;
      paymentMethod: PaymentMethod;
    }) => {
      if (cart.length === 0) {
        return { ok: false, message: 'Your cart is empty.' };
      }
      const orderItems = cart
        .map((c) => {
          const p = products.find((prod) => prod.id === c.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            image: p.image,
            price: p.price,
            quantity: c.quantity,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const orderNumber = `VRD-${1050 + orders.length + Math.floor(Math.random() * 90)}`;
      const deliveryDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(
        'en-US',
        { month: 'short', day: 'numeric', year: 'numeric' }
      );
      const order: Order = {
        id: orderNumber,
        userId: currentUser?.id ?? 'guest',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        items: orderItems,
        shippingAddress,
        subtotal: Math.round(cartSubtotal),
        discount: Math.round(cartDiscount),
        couponCode: activeCoupon?.code,
        shippingFee: Math.round(cartShipping),
        total: Math.round(cartTotal),
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'Pending on Delivery' : 'Paid',
        status: 'Processing',
        createdAt: new Date().toISOString(),
        estimatedDelivery: deliveryDate,
        trackingNumber: `TRK-${Math.floor(1000000 + Math.random() * 8999999)}-VRD`,
      };

      setOrders((prev) => [order, ...prev]);
      // Decrement product inventory
      setProducts((prev) =>
        prev.map((p) => {
          const bought = cart.find((c) => c.productId === p.id);
          if (!bought) return p;
          return { ...p, stock: Math.max(0, p.stock - bought.quantity) };
        })
      );
      setCart([]);
      setAppliedCouponCode(null);
      if (supabaseConnected) {
        fetch('/api/supabase/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: order.id,
            userId: order.userId,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            paymentMethod: order.paymentMethod,
            couponCode: activeCoupon?.code,
            shippingAddress: order.shippingAddress,
            items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
          }),
        })
          .then(async (res) => {
            if (!res.ok && res.status !== 503) {
              notify('Order saved locally — could not sync to Supabase.', 'error');
            }
          })
          .catch(() => {
            notify('Order saved locally — network error syncing to Supabase.', 'error');
          });
      }
      notify(`Order ${order.id} confirmed!`, 'success');
      return { ok: true, order };
    },
    [
      cart,
      products,
      orders.length,
      currentUser,
      cartSubtotal,
      cartDiscount,
      activeCoupon,
      cartShipping,
      cartTotal,
      supabaseConnected,
      notify,
    ]
  );

  const addReview = useCallback(
    (input: { productId: string; author: string; rating: number; title: string; comment: string }) => {
      const review: Review = {
        id: `rev-${Date.now()}`,
        productId: input.productId,
        author: input.author.trim() || 'Happy Parent',
        rating: input.rating,
        title: input.title.trim(),
        comment: input.comment.trim(),
        date: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      setReviews((prev) => [review, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== input.productId) return p;
          const totalRating = p.rating * p.reviewCount + input.rating;
          const nextCount = p.reviewCount + 1;
          return {
            ...p,
            reviewCount: nextCount,
            rating: Number((totalRating / nextCount).toFixed(1)),
          };
        })
      );
      if (supabaseConnected) {
        fetch('/api/supabase/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        }).catch(() => {
          // Local review remains saved
        });
      }
      notify('Thank you for your review!', 'success');
    },
    [supabaseConnected, notify]
  );

  const submitContact = useCallback(
    (data: Omit<ContactSubmission, 'id' | 'createdAt'>) => {
      const submission: ContactSubmission = {
        ...data,
        id: `msg-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setContacts((prev) => [submission, ...prev]);
      if (supabaseConnected) {
        fetch('/api/supabase/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }).catch(() => {
          // Local message remains saved
        });
      }
      notify('Message received — our team will reply shortly.', 'success');
    },
    [supabaseConnected, notify]
  );

  const upsertProduct = useCallback(
    (input: Omit<Product, 'id'> & { id?: string }) => {
      const product: Product = {
        ...input,
        id: input.id ?? `prod-${Date.now()}`,
      };
      setProducts((prev) => {
        if (input.id && prev.some((p) => p.id === input.id)) {
          return prev.map((p) => (p.id === input.id ? product : p));
        }
        return [product, ...prev];
      });
      notify(input.id ? `Updated ${product.name}` : `Added ${product.name}`, 'success');
      return product;
    },
    [notify]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      setWishlist((prev) => prev.filter((w) => w !== id));
      notify('Product deleted');
    },
    [notify]
  );

  const adjustStock = useCallback((id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      notify(`Order ${orderId} updated to ${status}`, 'success');
    },
    [notify]
  );

  const upsertCoupon = useCallback(
    (coupon: Coupon) => {
      const normalized = { ...coupon, code: coupon.code.trim().toUpperCase() };
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code.toUpperCase() === normalized.code);
        if (exists) {
          return prev.map((c) => (c.code.toUpperCase() === normalized.code ? normalized : c));
        }
        return [normalized, ...prev];
      });
      notify(`Coupon ${normalized.code} saved`, 'success');
    },
    [notify]
  );

  const refreshCatalog = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/supabase/catalog', { cache: 'no-store' });
      if (!res.ok) return false;
      const data = (await res.json()) as {
        configured?: boolean;
        mode?: 'none' | 'publishable' | 'service';
        products?: Product[];
        coupons?: Coupon[];
        reviews?: Review[];
      };
      if (!data.configured) {
        setSupabaseConnected(false);
        setSupabaseMode('none');
        return false;
      }
      setSupabaseConnected(true);
      setSupabaseMode(data.mode === 'service' ? 'service' : 'publishable');
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (Array.isArray(data.coupons) && data.coupons.length > 0) {
        setCoupons(data.coupons);
      }
      if (Array.isArray(data.reviews) && data.reviews.length > 0) {
        setReviews(data.reviews);
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const replaceOrdersFromServer = useCallback((nextOrders: Order[]) => {
    if (Array.isArray(nextOrders)) {
      setOrders(nextOrders);
    }
  }, []);

  const deleteCoupon = useCallback(
    (code: string) => {
      setCoupons((prev) => prev.filter((c) => c.code.toUpperCase() !== code.toUpperCase()));
      notify(`Coupon ${code} removed`);
    },
    [notify]
  );

  const value: StoreContextValue = {
    hydrated,
    products,
    cart,
    wishlist,
    users,
    currentUser,
    addresses,
    orders,
    coupons,
    reviews,
    appliedCouponCode: activeCoupon?.code ?? null,
    isCartOpen,
    isSearchOpen,
    toasts,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTotal,
    setCartOpen,
    setSearchOpen,
    notify,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    register,
    login,
    loginAsDemo,
    logout,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    placeOrder,
    addReview,
    submitContact,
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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
