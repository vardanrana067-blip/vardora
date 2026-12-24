import { NextResponse } from 'next/server';
import {
  getSupabaseServerClient,
  mapCouponRow,
  mapProductRow,
  mapReviewRow,
} from '@/lib/supabase-server';

export async function GET() {
  const conn = getSupabaseServerClient();
  if (!conn) {
    return NextResponse.json({ configured: false, mode: 'none' });
  }
  const { client: supabase, mode } = conn;

  try {
    const [productsRes, couponsRes, reviewsRes] = await Promise.all([
      supabase.from('products').select('*').order('sku', { ascending: true }),
      supabase.from('coupons').select('*').eq('active', true),
      supabase.from('reviews').select('*').order('review_date', { ascending: false }),
    ]);

    if (productsRes.error || couponsRes.error || reviewsRes.error) {
      console.error('Supabase catalog query error', {
        products: productsRes.error?.message,
        coupons: couponsRes.error?.message,
        reviews: reviewsRes.error?.message,
      });
      return NextResponse.json(
        { configured: true, mode, error: 'Unable to load catalog from database.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      configured: true,
      mode,
      products: (productsRes.data ?? []).map((row) => mapProductRow(row as Record<string, unknown>)),
      coupons: (couponsRes.data ?? []).map((row) => mapCouponRow(row as Record<string, unknown>)),
      reviews: (reviewsRes.data ?? []).map((row) => mapReviewRow(row as Record<string, unknown>)),
    });
  } catch (err) {
    console.error('Supabase catalog unexpected error', err);
    return NextResponse.json(
      { configured: true, mode, error: 'Unable to load catalog from database.' },
      { status: 500 }
    );
  }
}
