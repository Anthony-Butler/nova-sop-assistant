import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()

  // No query — return all documents
  if (!q) {
    const { data, error } = await supabaseAdmin
      .from('documents')
      .select('id, title, filename, file_type, category, created_at')
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data ?? [])
  }

  // Sanitize query for tsquery (replace special chars with spaces)
  const sanitized = q.replace(/[^a-zA-Z0-9\s]/g, ' ').trim()

  // Full-text search first
  if (sanitized) {
    const { data: ftsData, error: ftsError } = await supabaseAdmin
      .from('documents')
      .select('id, title, filename, file_type, category, created_at')
      .textSearch('search_vector', sanitized, { type: 'websearch' })

    if (!ftsError && ftsData && ftsData.length > 0) {
      return NextResponse.json(ftsData)
    }
  }

  // Fallback: ILIKE on title and content
  const { data: likeData, error: likeError } = await supabaseAdmin
    .from('documents')
    .select('id, title, filename, file_type, category, created_at')
    .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
    .order('created_at', { ascending: false })

  if (likeError) return NextResponse.json({ error: likeError.message }, { status: 500 })
  return NextResponse.json(likeData ?? [])
}
