import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { parseDocument } from '@/lib/document-parser'

export const maxDuration = 30

const ALLOWED_TYPES = ['txt', 'docx', 'doc']
const MAX_SIZE_MB = 10

export async function POST(request: NextRequest) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const file = formData.get('file') as File | null
  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_TYPES.includes(ext)) {
    return NextResponse.json(
      { error: `Unsupported file type. Please upload a .txt or .docx file.` },
      { status: 400 }
    )
  }

  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return NextResponse.json(
      { error: `File too large. Maximum size is ${MAX_SIZE_MB}MB.` },
      { status: 400 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  let parsed: { title: string; content: string }
  try {
    parsed = await parseDocument(buffer, file.name)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to parse file'
    return NextResponse.json({ error: msg }, { status: 422 })
  }

  // Upload original file to Supabase Storage
  const storagePath = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`
  const { error: storageError } = await supabaseAdmin.storage
    .from('sop-files')
    .upload(storagePath, buffer, { contentType: file.type || 'application/octet-stream' })

  const fileUrl = storageError
    ? null
    : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/sop-files/${storagePath}`

  const { data, error } = await supabaseAdmin
    .from('documents')
    .insert({
      title: parsed.title,
      filename: file.name,
      content: parsed.content,
      file_type: ext,
      file_url: fileUrl,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
