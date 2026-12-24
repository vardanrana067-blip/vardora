import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, mapCouponRow, verifyAdminPasscode } from '@/lib/supabase-server';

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
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase().slice(0, 40) : '';
    const type = body.type === 'fixed' ? 'fixed' : 'percent';
    const value = Number(body.value);
    const minOrder = Math.max(0, Number(body.minOrder) || 0);
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 255) : '';
    const active = body.active !== false;

    if (!code || !/^[A-Z0-9_-]{2,40}$/.test(code) || !Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: 'Valid coupon code and positive value are required.' }, { status: 400 });
    }
    if (type === 'percent' && value > 90) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 90%.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('coupons')
      .upsert({
        code,
        type,
        value,
        min_order: minOrder,
        description,
        active,
      })
      .select()
      .single();

    if (error) {
      console.error('Coupon upsert error', error.message);
      return NextResponse.json({ error: 'Unable to save coupon.' }, { status: 500 });
    }

    return NextResponse.json({ coupon: mapCouponRow(data as Record<string, unknown>) });
  } catch (err) {
    console.error('Admin coupon POST error', err);
    return NextResponse.json({ error: 'Invalid coupon request.' }, { status: 400 });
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

  const code = req.nextUrl.searchParams.get('code')?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: 'Coupon code is required.' }, { status: 400 });
  }

  const { error } = await supabase.from('coupons').delete().eq('code', code);
  if (error) {
    console.error('Coupon delete error', error.message);
    return NextResponse.json({ error: 'Unable to delete coupon.' }, { status: 500 });
  }
  return NextResponse.json({ deleted: true, code });
}
