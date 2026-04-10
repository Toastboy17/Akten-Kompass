import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';

  if (!q || q.length < 2) {
    return NextResponse.json({ companies: [] });
  }

  try {
    // Full-text search using Postgres ilike
    const { data: companies, error } = await supabase
      .from('companies')
      .select('id, name, category, street, city, postal_code, country, website')
      .ilike('name', `%${q}%`)
      .order('is_verified', { ascending: false })
      .order('name')
      .limit(10);

    if (error) throw error;

    return NextResponse.json({ companies: companies ?? [] });
  } catch (error: any) {
    console.error('Company search error:', error);
    return NextResponse.json({ companies: [] });
  }
}
