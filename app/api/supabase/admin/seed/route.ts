import { NextRequest, NextResponse } from 'next/server';
import {
  BRANDS,
  CATEGORIES,
  INITIAL_ADDRESSES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from '@/lib/seed-data';
import { getSupabaseAdmin, toProductRow, verifyAdminPasscode } from '@/lib/supabase-server';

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
    const catRes = await supabase.from('categories').upsert(
      CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image_url: c.image,
        description: c.description,
      }))
    );
    if (catRes.error) throw catRes.error;

    const brandRes = await supabase.from('brands').upsert(
      BRANDS.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        logo_url: b.logo,
        tagline: b.tagline,
      }))
    );
    if (brandRes.error) throw brandRes.error;

    const prodRes = await supabase
      .from('products')
      .upsert(INITIAL_PRODUCTS.map((p) => toProductRow(p)));
    if (prodRes.error) throw prodRes.error;

    const usersRes = await supabase.from('users').upsert([
      {
        id: 'demo-customer',
        name: 'Maya Patel',
        email: 'maya@example.com',
        role: 'customer',
        phone: '+91 98201 55148',
        password_hash: 'REPLACE_WITH_BCRYPT_HASH',
        created_at: '2026-10-12T09:00:00.000Z',
      },
      {
        id: 'demo-admin',
        name: 'VARDORA Store Admin',
        email: 'admin@vardora.shop',
        role: 'admin',
        phone: '+91 98200 11223',
        password_hash: 'REPLACE_WITH_BCRYPT_HASH',
        created_at: '2026-09-01T08:00:00.000Z',
      },
    ]);
    if (usersRes.error) throw usersRes.error;

    const addrRes = await supabase.from('addresses').upsert(
      INITIAL_ADDRESSES.map((a) => ({
        id: a.id,
        user_id: a.userId,
        label: a.label,
        full_name: a.fullName,
        phone: a.phone,
        street: a.street,
        city: a.city,
        state: a.state,
        postal_code: a.postalCode,
        country: a.country,
        is_default: Boolean(a.isDefault),
      }))
    );
    if (addrRes.error) throw addrRes.error;

    const couponRes = await supabase.from('coupons').upsert(
      INITIAL_COUPONS.map((cp) => ({
        code: cp.code,
        type: cp.type,
        value: cp.value,
        min_order: cp.minOrder,
        description: cp.description,
        active: cp.active,
      }))
    );
    if (couponRes.error) throw couponRes.error;

    const reviewRes = await supabase.from('reviews').upsert(
      INITIAL_REVIEWS.map((r) => ({
        id: r.id,
        product_id: r.productId,
        author: r.author,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        review_date: r.date,
        verified: r.verified,
      }))
    );
    if (reviewRes.error) throw reviewRes.error;

    // Seed sample orders without duplicating order_items on repeated calls
    for (const o of INITIAL_ORDERS) {
      const { data: existingOrder } = await supabase
        .from('orders')
        .select('id')
        .eq('id', o.id)
        .maybeSingle();

      if (!existingOrder) {
        const addr = o.shippingAddress;
        const insOrder = await supabase.from('orders').insert({
          id: o.id,
          user_id: o.userId,
          customer_name: o.customerName,
          customer_email: o.customerEmail,
          shipping_label: addr.label,
          shipping_full_name: addr.fullName,
          shipping_phone: addr.phone,
          shipping_street: addr.street,
          shipping_city: addr.city,
          shipping_state: addr.state,
          shipping_postal_code: addr.postalCode,
          shipping_country: addr.country,
          subtotal: o.subtotal,
          discount: o.discount,
          coupon_code: o.couponCode ?? null,
          shipping_fee: o.shippingFee,
          total: o.total,
          payment_method: o.paymentMethod,
          payment_status: o.paymentStatus,
          status: o.status,
          tracking_number: o.trackingNumber,
          estimated_delivery: o.estimatedDelivery,
          created_at: o.createdAt,
        });
        if (insOrder.error) throw insOrder.error;

        const insItems = await supabase.from('order_items').insert(
          o.items.map((item) => ({
            order_id: o.id,
            product_id: item.productId,
            product_name: item.name,
            image_url: item.image,
            unit_price: item.price,
            quantity: item.quantity,
          }))
        );
        if (insItems.error) throw insItems.error;
      }
    }

    return NextResponse.json({
      seeded: true,
      counts: {
        categories: CATEGORIES.length,
        brands: BRANDS.length,
        products: INITIAL_PRODUCTS.length,
        coupons: INITIAL_COUPONS.length,
        reviews: INITIAL_REVIEWS.length,
        orders: INITIAL_ORDERS.length,
      },
    });
  } catch (err) {
    console.error('Supabase seed error', err);
    return NextResponse.json(
      { error: 'Unable to seed Supabase tables. Ensure schema SQL has been executed.' },
      { status: 500 }
    );
  }
}
