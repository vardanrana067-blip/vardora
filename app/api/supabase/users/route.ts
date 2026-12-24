import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-server';

function hashPasswordServer(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derived) => {
      if (err) return reject(err);
      resolve(`scrypt:${salt}:${derived.toString('hex')}`);
    });
  });
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        configured: false,
        error: 'Saving accounts requires SUPABASE_SERVICE_ROLE_KEY on the server.',
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id =
      typeof body.id === 'string' && /^usr-[a-zA-Z0-9-]{4,60}$/.test(body.id)
        ? body.id
        : `usr-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 190) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : null;

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      return NextResponse.json(
        { error: 'Valid name, email, and 6+ character password are required.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPasswordServer(password);

    // Always force customer role server-side; never trust client-supplied role
    const { error } = await supabase.from('users').insert({
      id,
      name,
      email,
      role: 'customer',
      phone,
      password_hash: passwordHash,
    });

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'An account with this email already exists.' },
          { status: 409 }
        );
      }
      console.error('User insert error', error.message);
      return NextResponse.json({ error: 'Unable to save account.' }, { status: 500 });
    }

    return NextResponse.json({ configured: true, id }, { status: 201 });
  } catch (err) {
    console.error('Supabase user registration error', err);
    return NextResponse.json({ error: 'Invalid registration request.' }, { status: 400 });
  }
}
