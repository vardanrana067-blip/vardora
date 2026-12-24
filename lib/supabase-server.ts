import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import type {
  AgeGroup,
  Coupon,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
} from './types';

let cachedAdminClient: SupabaseClient | null = null;
let cachedAdminKey = '';
let cachedServerClient: SupabaseClient | null = null;
let cachedServerKey = '';

const PROJECT_ID_RE = /^[a-z0-9-]{4,40}$/;

export type SupabaseMode = 'none' | 'publishable' | 'service';

export function getSupabaseProjectUrl(): string | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      return null;
    }
  }
  const projectId = process.env.SUPABASE_PROJECT_ID?.trim().toLowerCase();
  if (projectId && PROJECT_ID_RE.test(projectId)) {
    return `https://${projectId}.supabase.co`;
  }
  return null;
}

export function getSupabaseMode(): SupabaseMode {
  if (!getSupabaseProjectUrl()) return 'none';
  if (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) return 'service';
  if (process.env.SUPABASE_PUBLISHABLE_KEY?.trim()) return 'publishable';
  return 'none';
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseMode() !== 'none';
}

export function isSupabaseAdminConfigured(): boolean {
  return getSupabaseMode() === 'service';
}

/**
 * Privileged server-only client backed strictly by SUPABASE_SERVICE_ROLE_KEY.
 * Use for admin operations, seeding, user accounts, addresses, and private reads.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = getSupabaseProjectUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  const sig = `${url}::${key.length}`;
  if (cachedAdminClient && cachedAdminKey === sig) {
    return cachedAdminClient;
  }
  cachedAdminClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedAdminKey = sig;
  return cachedAdminClient;
}

/**
 * Server-side client that uses SUPABASE_SERVICE_ROLE_KEY when set,
 * or falls back to SUPABASE_PUBLISHABLE_KEY for catalog reads and form/order inserts.
 */
export function getSupabaseServerClient(): {
  client: SupabaseClient;
  mode: 'service' | 'publishable';
} | null {
  const admin = getSupabaseAdmin();
  if (admin) {
    return { client: admin, mode: 'service' };
  }
  const url = getSupabaseProjectUrl();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  const sig = `${url}::${key.length}`;
  if (!cachedServerClient || cachedServerKey !== sig) {
    cachedServerClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedServerKey = sig;
  }
  return { client: cachedServerClient, mode: 'publishable' };
}

export function verifyAdminPasscode(req: NextRequest): { ok: boolean; status: number; error?: string } {
  const expected = process.env.ADMIN_PASSCODE?.trim();
  if (!expected) {
    return {
      ok: false,
      status: 403,
      error: 'Admin passcode is not configured on the server.',
    };
  }
  const authHeader = req.headers.get('authorization');
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const provided = req.headers.get('x-admin-passcode')?.trim() || bearer;
  if (!provided) {
    return { ok: false, status: 401, error: 'Authorization required.' };
  }
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 403, error: 'Invalid credentials.' };
  }
  return { ok: true, status: 200 };
}

export function sanitizeImageUrl(url: string | undefined): string {
  if (!url) return '/assets/vardora/prod-teddy-bear.png';
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    // Reject unsafe schemes
  }
  return '/assets/vardora/prod-teddy-bear.png';
}

export const ALLOWED_ORDER_STATUSES: readonly OrderStatus[] = [
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const ALLOWED_AGE_GROUPS: readonly AgeGroup[] = [
  '0-2 Years',
  '3-5 Years',
  '6-8 Years',
  '9+ Years',
];

export const ALLOWED_PAYMENT_METHODS: readonly PaymentMethod[] = ['card', 'paypal', 'cod'];

export function isValidOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && ALLOWED_ORDER_STATUSES.includes(value as OrderStatus);
}

export function isValidAgeGroup(value: unknown): value is AgeGroup {
  return typeof value === 'string' && ALLOWED_AGE_GROUPS.includes(value as AgeGroup);
}

export function isValidPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === 'string' && ALLOWED_PAYMENT_METHODS.includes(value as PaymentMethod);
}

export function mapProductRow(row: Record<string, unknown>): Product {
  const image = sanitizeImageUrl(typeof row.image_url === 'string' ? row.image_url : undefined);
  const galleryRaw = Array.isArray(row.gallery_json) ? row.gallery_json : [image];
  const highlightsRaw = Array.isArray(row.highlights_json) ? row.highlights_json : undefined;
  return {
    id: String(row.id),
    sku: String(row.sku),
    name: String(row.name),
    shortSubtitle: String(row.short_subtitle ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category_slug),
    brand: String(row.brand_name),
    ageGroup: isValidAgeGroup(row.age_group) ? row.age_group : '3-5 Years',
    price: Number(row.price),
    originalPrice: Number(row.original_price ?? row.price),
    rating: Number(row.rating ?? 0),
    reviewCount: Number(row.review_count ?? 0),
    stock: Number(row.stock ?? 0),
    image,
    gallery: galleryRaw.map((g) => sanitizeImageUrl(typeof g === 'string' ? g : undefined)),
    isBestSeller: Boolean(row.is_best_seller),
    isNewArrival: Boolean(row.is_new_arrival),
    isOnSale: Boolean(row.is_on_sale),
    material: typeof row.material === 'string' ? row.material : undefined,
    dimensions: typeof row.dimensions === 'string' ? row.dimensions : undefined,
    weight: typeof row.weight === 'string' ? row.weight : undefined,
    safetyCert: typeof row.safety_cert === 'string' ? row.safety_cert : undefined,
    highlights: highlightsRaw?.filter((h): h is string => typeof h === 'string'),
  };
}

export function toProductRow(p: Product) {
  const safeImage = sanitizeImageUrl(p.image);
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    short_subtitle: p.shortSubtitle,
    description: p.description,
    category_slug: p.category,
    brand_name: p.brand,
    age_group: p.ageGroup,
    price: p.price,
    original_price: p.originalPrice,
    rating: p.rating,
    review_count: p.reviewCount,
    stock: p.stock,
    image_url: safeImage,
    gallery_json: (p.gallery?.length ? p.gallery : [safeImage]).map(sanitizeImageUrl),
    is_best_seller: Boolean(p.isBestSeller),
    is_new_arrival: Boolean(p.isNewArrival),
    is_on_sale: Boolean(p.isOnSale),
    material: p.material ?? null,
    dimensions: p.dimensions ?? null,
    weight: p.weight ?? null,
    safety_cert: p.safetyCert ?? null,
    highlights_json: p.highlights ?? null,
  };
}

export function mapCouponRow(row: Record<string, unknown>): Coupon {
  return {
    code: String(row.code),
    type: row.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(row.value),
    minOrder: Number(row.min_order ?? 0),
    description: String(row.description ?? ''),
    active: Boolean(row.active),
  };
}

export function mapReviewRow(row: Record<string, unknown>): Review {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    author: String(row.author),
    rating: Number(row.rating),
    title: String(row.title),
    comment: String(row.comment),
    date: String(row.review_date),
    verified: Boolean(row.verified),
  };
}

export function mapOrderRow(
  row: Record<string, unknown>,
  items: Record<string, unknown>[]
): Order {
  const mappedItems: OrderItem[] = items.map((item) => ({
    productId: String(item.product_id),
    name: String(item.product_name),
    image: sanitizeImageUrl(typeof item.image_url === 'string' ? item.image_url : undefined),
    price: Number(item.unit_price),
    quantity: Number(item.quantity),
  }));
  return {
    id: String(row.id),
    userId: String(row.user_id ?? 'guest'),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    items: mappedItems,
    shippingAddress: {
      label: String(row.shipping_label ?? 'Home'),
      fullName: String(row.shipping_full_name ?? row.customer_name),
      phone: String(row.shipping_phone ?? ''),
      street: String(row.shipping_street ?? ''),
      city: String(row.shipping_city ?? ''),
      state: String(row.shipping_state ?? ''),
      postalCode: String(row.shipping_postal_code ?? ''),
      country: String(row.shipping_country ?? 'India'),
    },
    subtotal: Number(row.subtotal),
    discount: Number(row.discount ?? 0),
    couponCode: typeof row.coupon_code === 'string' ? row.coupon_code : undefined,
    shippingFee: Number(row.shipping_fee ?? 0),
    total: Number(row.total),
    paymentMethod: isValidPaymentMethod(row.payment_method) ? row.payment_method : 'cod',
    paymentStatus: row.payment_status === 'Paid' ? 'Paid' : 'Pending on Delivery',
    status: isValidOrderStatus(row.status) ? row.status : 'Processing',
    createdAt: String(row.created_at),
    estimatedDelivery: String(row.estimated_delivery),
    trackingNumber: String(row.tracking_number),
  };
}
