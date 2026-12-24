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
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const author = typeof body.author === 'string' ? body.author.trim().slice(0, 120) : 'Happy Parent';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 180) : '';
    const comment = typeof body.comment === 'string' ? body.comment.trim().slice(0, 1200) : '';
    const rating = Number(body.rating);

    if (!productId || !title || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Please complete all review fields.' }, { status: 400 });
    }

    const review = {
      id: `rev-${Date.now()}-${crypto.randomInt(100, 999)}`,
      product_id: productId,
      author: author || 'Happy Parent',
      rating,
      title,
      comment,
      review_date: new Date().toISOString().slice(0, 10),
      verified: true,
    };

    const { error } = await supabase.from('reviews').insert(review);
    if (error) {
      console.error('Review insert error', error.message);
      return NextResponse.json({ error: 'Unable to save review.' }, { status: 500 });
    }

    return NextResponse.json({ configured: true, id: review.id }, { status: 201 });
  } catch (err) {
    console.error('Supabase review error', err);
    return NextResponse.json({ error: 'Invalid review request.' }, { status: 400 });
  }
}
