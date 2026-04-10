import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { data: doc, error } = await supabase
    .from('documents')
    .select('*, document_analyses(*)')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (error || !doc) {
    return NextResponse.json({ error: 'Dokument nicht gefunden' }, { status: 404 });
  }

  return NextResponse.json({ document: doc });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  // Get doc to find storage path
  const { data: doc } = await supabase
    .from('documents')
    .select('storage_path')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  // Delete from storage if exists
  if (doc?.storage_path) {
    await supabase.storage.from('documents').remove([doc.storage_path]);
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json({ error: 'Löschen fehlgeschlagen' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
