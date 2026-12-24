import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '@/lib/seed-data';
import {
  getSupabaseServerClient,
  isValidPaymentMethod,
} from '@/lib/supabase-server';

interface IncomingCartItem {
  productId: string;
  quantity: number;
}

export async function POST(req: NextRequest) {
  const conn = getSupabaseServerClient();
  if (!conn) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }
  const { client: supabase, mode } = conn;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 120) : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim().slice(0, 190) : '';
    const paymentMethod = body.paymentMethod;
    const couponCode =
      typeof body.couponCode === 'string' && body.couponCode.trim()
        ? body.couponCode.trim().toUpperCase().slice(0, 40)
        : null;
    const addr =
      body.shippingAddress && typeof body.shippingAddress === 'object'
        ? (body.shippingAddress as Record<string, unknown>)
        : null;

    if (!customerName || !customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: 'Valid customer name and email are required.' }, { status: 400 });
    }
    if (!isValidPaymentMethod(paymentMethod)) {
      return NextResponse.json({ error: 'Invalid payment method.' }, { status: 400 });
    }
    if (!addr) {
      return NextResponse.json({ error: 'Shipping address is required.' }, { status: 400 });
    }

    const items: IncomingCartItem[] = rawItems
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const e = entry as Record<string, unknown>;
        const productId = typeof e.productId === 'string' ? e.productId.trim() : '';
        const quantity = Number(e.quantity);
        if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
        return { productId, quantity };
      })
      .filter((x): x is IncomingCartItem => x !== null);

    if (items.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one valid item.' }, { status: 400 });
    }

    const productIds = items.map((i) => i.productId);
    const { data: dbProducts, error: prodErr } = await supabase
      .from('products')
      .select('id, name, image_url, price, stock')
      .in('id', productIds);

    if (prodErr || !dbProducts || dbProducts.length === 0) {
      console.error('Order product lookup error', prodErr?.message);
      return NextResponse.json({ error: 'Could not verify product inventory.' }, { status: 400 });
    }

    const productMap = new Map(dbProducts.map((p) => [String(p.id), p]));
    let subtotal = 0;
    const verifiedItems: {
      product_id: string;
      product_name: string;
      image_url: string;
      unit_price: number;
      quantity: number;
      nextStock: number;
    }[] = [];

    for (const item of items) {
      const dbProd = productMap.get(item.productId);
      if (!dbProd) {
        return NextResponse.json({ error: 'One or more products are unavailable.' }, { status: 400 });
      }
      const stock = Number(dbProd.stock ?? 0);
      if (stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${String(dbProd.name)}.` },
          { status: 409 }
        );
      }
      const price = Number(dbProd.price);
      subtotal += price * item.quantity;
      verifiedItems.push({
        product_id: String(dbProd.id),
        product_name: String(dbProd.name),
        image_url: String(dbProd.image_url),
        unit_price: price,
        quantity: item.quantity,
        nextStock: stock - item.quantity,
      });
    }

    // Recompute coupon discount authoritatively from DB
    let discount = 0;
    let appliedCoupon: string | null = null;
    if (couponCode) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode)
        .eq('active', true)
        .maybeSingle();

      if (coupon && subtotal >= Number(coupon.min_order ?? 0)) {
        appliedCoupon = String(coupon.code);
        discount =
          coupon.type === 'percent'
            ? (subtotal * Number(coupon.value)) / 100
            : Math.min(subtotal, Number(coupon.value));
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = Math.round(afterDiscount + shippingFee);

    const orderId =
      typeof body.id === 'string' && /^VRD-[A-Z0-9-]{4,20}$/.test(body.id)
        ? body.id
        : `VRD-${crypto.randomInt(1000, 999999)}`;
    const trackingNumber = `TRK-${crypto.randomInt(1000000, 9999999)}-VRD`;
    const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(
      'en-US',
      { month: 'short', day: 'numeric', year: 'numeric' }
    );

    const { error: orderErr } = await supabase.from('orders').insert({
      id: orderId,
      user_id: typeof body.userId === 'string' ? body.userId.slice(0, 80) : 'guest',
      customer_name: customerName,
      customer_email: customerEmail,
      shipping_label: typeof addr.label === 'string' ? addr.label.slice(0, 60) : 'Home',
      shipping_full_name: typeof addr.fullName === 'string' ? addr.fullName.slice(0, 120) : customerName,
      shipping_phone: typeof addr.phone === 'string' ? addr.phone.slice(0, 40) : '',
      shipping_street: typeof addr.street === 'string' ? addr.street.slice(0, 255) : '',
      shipping_city: typeof addr.city === 'string' ? addr.city.slice(0, 100) : '',
      shipping_state: typeof addr.state === 'string' ? addr.state.slice(0, 100) : '',
      shipping_postal_code: typeof addr.postalCode === 'string' ? addr.postalCode.slice(0, 20) : '',
      shipping_country: typeof addr.country === 'string' ? addr.country.slice(0, 80) : 'India',
      subtotal: Math.round(subtotal),
      discount: Math.round(discount),
      coupon_code: appliedCoupon,
      shipping_fee: Math.round(shippingFee),
      total,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'cod' ? 'Pending on Delivery' : 'Paid',
      status: 'Processing',
      tracking_number: trackingNumber,
      estimated_delivery: estimatedDelivery,
    });

    if (orderErr) {
      console.error('Order insert error', orderErr.message);
      return NextResponse.json({ error: 'Unable to save order right now.' }, { status: 500 });
    }

    const { error: itemsErr } = await supabase.from('order_items').insert(
      verifiedItems.map((vi) => ({
        order_id: orderId,
        product_id: vi.product_id,
        product_name: vi.product_name,
        image_url: vi.image_url,
        unit_price: vi.unit_price,
        quantity: vi.quantity,
      }))
    );

    if (itemsErr) {
      console.error('Order items insert error', itemsErr.message);
      return NextResponse.json({ error: 'Unable to save order items.' }, { status: 500 });
    }

    // Decrement product inventory only when running with privileged service_role key
    if (mode === 'service') {
      await Promise.all(
        verifiedItems.map((vi) =>
          supabase.from('products').update({ stock: vi.nextStock }).eq('id', vi.product_id)
        )
      );
    }

    return NextResponse.json(
      {
        configured: true,
        mode,
        orderId,
        trackingNumber,
        estimatedDelivery,
        subtotal: Math.round(subtotal),
        discount: Math.round(discount),
        shippingFee: Math.round(shippingFee),
        total,
        status: 'Processing',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Supabase order creation error', err);
    return NextResponse.json({ error: 'Invalid order request.' }, { status: 400 });
  }
}
