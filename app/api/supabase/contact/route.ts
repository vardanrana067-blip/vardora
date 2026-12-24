import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const conn = getSupabaseServerClient();
  if (!conn) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }
  const supabase = conn.client;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 190) : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 180) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      return NextResponse.json({ error: 'Please complete all contact form fields.' }, { status: 400 });
    }

    const { error } = await supabase.from('contact_messages').insert({
      id: `msg-${Date.now()}-${crypto.randomInt(100, 999)}`,
      name,
      email,
      subject,
      message,
    });

    if (error) {
      console.error('Contact insert error', error.message);
      return NextResponse.json({ error: 'Unable to submit message.' }, { status: 500 });
    }

    return NextResponse.json({ configured: true, ok: true }, { status: 201 });
  } catch (err) {
    console.error('Supabase contact error', err);
    return NextResponse.json({ error: 'Invalid contact request.' }, { status: 400 });
  }
}
