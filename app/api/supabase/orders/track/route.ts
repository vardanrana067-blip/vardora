import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-server';

export async function GET(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ configured: false });
  }

  const orderId = req.nextUrl.searchParams.get('id')?.trim().toUpperCase() ?? '';
  if (!orderId || !/^VRD-[A-Z0-9-]{3,24}$/.test(orderId)) {
    return NextResponse.json({ error: 'Please provide a valid Order ID.' }, { status: 400 });
  }

  try {
    const { data: order, error } = await supabase
      .from('orders')
      .select(
        'id, status, tracking_number, estimated_delivery, subtotal, discount, shipping_fee, total, payment_status, shipping_city, shipping_state, created_at'
      )
      .eq('id', orderId)
      .maybeSingle();

    if (error) {
      console.error('Order track lookup error', error.message);
      return NextResponse.json({ error: 'Unable to look up order.' }, { status: 500 });
    }
    if (!order) {
      return NextResponse.json({ configured: true, order: null }, { status: 404 });
    }

    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, product_name, image_url, unit_price, quantity')
      .eq('order_id', orderId);

    return NextResponse.json({
      configured: true,
      order: {
        id: order.id,
        status: order.status,
        trackingNumber: order.tracking_number,
        estimatedDelivery: order.estimated_delivery,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount ?? 0),
        shippingFee: Number(order.shipping_fee ?? 0),
        total: Number(order.total),
        paymentStatus: order.payment_status,
        destination: `${order.shipping_city}, ${order.shipping_state}`,
        createdAt: order.created_at,
        items: (items ?? []).map((item) => ({
          productId: item.product_id,
          name: item.product_name,
          image: item.image_url,
          price: Number(item.unit_price),
          quantity: Number(item.quantity),
        })),
      },
    });
  } catch (err) {
    console.error('Supabase track error', err);
    return NextResponse.json({ error: 'Unable to look up order.' }, { status: 500 });
  }
}
