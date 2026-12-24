import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        configured: false,
        error: 'Saving addresses requires SUPABASE_SERVICE_ROLE_KEY on the server.',
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id =
      typeof body.id === 'string' && /^addr-[a-zA-Z0-9-]{4,60}$/.test(body.id)
        ? body.id
        : `addr-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const userId =
      typeof body.userId === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(body.userId)
        ? body.userId
        : 'guest';
    const label = typeof body.label === 'string' ? body.label.trim().slice(0, 60) : 'Home';
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const street = typeof body.street === 'string' ? body.street.trim().slice(0, 255) : '';
    const city = typeof body.city === 'string' ? body.city.trim().slice(0, 100) : '';
    const state = typeof body.state === 'string' ? body.state.trim().slice(0, 100) : '';
    const postalCode = typeof body.postalCode === 'string' ? body.postalCode.trim().slice(0, 20) : '';
    const country = typeof body.country === 'string' ? body.country.trim().slice(0, 80) : 'India';
    const isDefault = Boolean(body.isDefault);

    if (!fullName || !street || !city || !state || !postalCode) {
      return NextResponse.json({ error: 'Please complete all address fields.' }, { status: 400 });
    }

    const { error } = await supabase.from('addresses').upsert({
      id,
      user_id: userId,
      label,
      full_name: fullName,
      phone,
      street,
      city,
      state,
      postal_code: postalCode,
      country,
      is_default: isDefault,
    });

    if (error) {
      console.error('Address upsert error', error.message);
      return NextResponse.json({ error: 'Unable to save address.' }, { status: 500 });
    }

    return NextResponse.json({ configured: true, id }, { status: 201 });
  } catch (err) {
    console.error('Supabase address error', err);
    return NextResponse.json({ error: 'Invalid address request.' }, { status: 400 });
  }
}
