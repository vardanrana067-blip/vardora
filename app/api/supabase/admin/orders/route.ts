import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabaseAdmin,
  isValidOrderStatus,
  mapOrderRow,
  verifyAdminPasscode,
} from '@/lib/supabase-server';

export async function GET(req: NextRequest) {
  const auth = verifyAdminPasscode(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }

  try {
    const [ordersRes, itemsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('order_items').select('*'),
    ]);

    if (ordersRes.error || itemsRes.error) {
      console.error('Admin orders query error', ordersRes.error?.message, itemsRes.error?.message);
      return NextResponse.json({ error: 'Unable to load orders.' }, { status: 500 });
    }

    const itemsByOrder = new Map<string, Record<string, unknown>[]>();
    for (const item of itemsRes.data ?? []) {
      const row = item as Record<string, unknown>;
      const oid = String(row.order_id);
      const list = itemsByOrder.get(oid) ?? [];
      list.push(row);
      itemsByOrder.set(oid, list);
    }

    const orders = (ordersRes.data ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return mapOrderRow(r, itemsByOrder.get(String(r.id)) ?? []);
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error('Admin orders GET error', err);
    return NextResponse.json({ error: 'Unable to load orders.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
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
    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    const status = body.status;
    if (!orderId || !isValidOrderStatus(status)) {
      return NextResponse.json({ error: 'Valid orderId and status are required.' }, { status: 400 });
    }
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      console.error('Order status update error', error.message);
      return NextResponse.json({ error: 'Unable to update order status.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, orderId, status });
  } catch (err) {
    console.error('Admin orders PATCH error', err);
    return NextResponse.json({ error: 'Invalid status update request.' }, { status: 400 });
  }
}
