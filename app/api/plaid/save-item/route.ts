import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { item_id, access_token, institution_name } = await request.json();

    // TODO: Later connect with real user_id from auth
    const user_id = 'user-123';   // temporary for testing

    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/plaid_items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!}`,
      },
      body: JSON.stringify({
        user_id,
        item_id,
        access_token,
        institution_name,
      }),
    });

    if (!res.ok) throw new Error('Failed to save');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to save bank connection' }, { status: 500 });
  }
}