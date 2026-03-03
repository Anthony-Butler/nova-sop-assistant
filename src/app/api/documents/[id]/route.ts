import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { data, error } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  }

  return NextResponse.json(data)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  // Get file_url first so we can remove from storage
  const { data: doc } = await supabaseAdmin
    .from('documents')
    .select('file_url')
    .eq('id', id)
    .single()

  if (doc?.file_url) {
    const storagePath = doc.file_url.split('/sop-files/')[1]
    if (storagePath) {
      await supabaseAdmin.storage.from('sop-files').remove([storagePath])
    }
  }

  const { error } = await supabaseAdmin.from('documents').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
