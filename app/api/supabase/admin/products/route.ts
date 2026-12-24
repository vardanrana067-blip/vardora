import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabaseAdmin,
  isValidAgeGroup,
  mapProductRow,
  sanitizeImageUrl,
  toProductRow,
  verifyAdminPasscode,
} from '@/lib/supabase-server';
import type { Product } from '@/lib/types';

export async function POST(req: NextRequest) {
  const auth = verifyAdminPasscode(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Atomic stock adjustment mode
    if (body.action === 'adjustStock') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      const delta = Number(body.delta);
      if (!id || !Number.isInteger(delta) || Math.abs(delta) > 1000) {
        return NextResponse.json({ error: 'Invalid stock adjustment.' }, { status: 400 });
      }
      const { data: existing, error: fetchErr } = await supabase
        .from('products')
        .select('stock')
        .eq('id', id)
        .maybeSingle();
      if (fetchErr || !existing) {
        return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
      }
      const nextStock = Math.max(0, Number(existing.stock ?? 0) + delta);
      const { error: updErr } = await supabase.from('products').update({ stock: nextStock }).eq('id', id);
      if (updErr) {
        console.error('Stock update error', updErr.message);
        return NextResponse.json({ error: 'Unable to update stock.' }, { status: 500 });
      }
      return NextResponse.json({ id, stock: nextStock });
    }

    // Full product upsert mode
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 180) : '';
    const sku = typeof body.sku === 'string' ? body.sku.trim().slice(0, 64) : '';
    const category = typeof body.category === 'string' ? body.category.trim().slice(0, 120) : '';
    const brand = typeof body.brand === 'string' ? body.brand.trim().slice(0, 120) : '';
    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice ?? price);
    const stock = Number(body.stock ?? 0);

    if (!name || !sku || !category || !brand || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: 'Invalid product fields.' }, { status: 400 });
    }

    const product: Product = {
      id: typeof body.id === 'string' && body.id.trim() ? body.id.trim() : `prod-${Date.now()}`,
      sku,
      name,
      shortSubtitle: typeof body.shortSubtitle === 'string' ? body.shortSubtitle.trim().slice(0, 180) : 'Premium Kids Toy',
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 2000) : '',
      category,
      brand,
      ageGroup: isValidAgeGroup(body.ageGroup) ? body.ageGroup : '3-5 Years',
      price,
      originalPrice: Math.max(price, Number.isFinite(originalPrice) ? originalPrice : price),
      rating: Number.isFinite(Number(body.rating)) ? Math.min(5, Math.max(0, Number(body.rating))) : 4.8,
      reviewCount: Math.max(0, Math.floor(Number(body.reviewCount) || 0)),
      stock: Math.max(0, Math.floor(Number.isFinite(stock) ? stock : 0)),
      image: sanitizeImageUrl(typeof body.image === 'string' ? body.image : undefined),
      gallery: Array.isArray(body.gallery)
        ? body.gallery.map((g) => sanitizeImageUrl(typeof g === 'string' ? g : undefined))
        : undefined,
      isBestSeller: Boolean(body.isBestSeller),
      isNewArrival: Boolean(body.isNewArrival),
      isOnSale: Boolean(body.isOnSale),
      material: typeof body.material === 'string' ? body.material.slice(0, 255) : undefined,
      dimensions: typeof body.dimensions === 'string' ? body.dimensions.slice(0, 120) : undefined,
      weight: typeof body.weight === 'string' ? body.weight.slice(0, 80) : undefined,
      safetyCert: typeof body.safetyCert === 'string' ? body.safetyCert.slice(0, 160) : undefined,
      highlights: Array.isArray(body.highlights)
        ? body.highlights.filter((h): h is string => typeof h === 'string').slice(0, 10)
        : undefined,
    };

    const { data, error } = await supabase
      .from('products')
      .upsert(toProductRow(product))
      .select()
      .single();

    if (error) {
      console.error('Product upsert error', error.message);
      return NextResponse.json({ error: 'Unable to save product.' }, { status: 500 });
    }

    return NextResponse.json({ product: mapProductRow(data as Record<string, unknown>) });
  } catch (err) {
    console.error('Admin product POST error', err);
    return NextResponse.json({ error: 'Invalid product request.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = verifyAdminPasscode(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }
  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'Product id is required.' }, { status: 400 });
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    console.error('Product delete error', error.message);
    return NextResponse.json({ error: 'Unable to delete product.' }, { status: 500 });
  }
  return NextResponse.json({ deleted: true, id });
}
