import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { buildSystemPrompt } from '@/lib/anthropic'

export const maxDuration = 30

export async function POST(request: NextRequest) {
  const { messages, documentId } = await request.json()

  type DocRow = { id: string; title: string; content: string }
  let docs: DocRow[] = []

  if (documentId) {
    // Chat scoped to a specific document
    const { data } = await supabaseAdmin
      .from('documents')
      .select('id, title, content')
      .eq('id', documentId)
      .single()
    if (data) docs = [data]
  } else {
    // Find relevant docs based on the last user message
    const lastUserMessage: string =
      [...messages].reverse().find((m: { role: string }) => m.role === 'user')?.content ?? ''

    const sanitized = lastUserMessage.replace(/[^a-zA-Z0-9\s]/g, ' ').trim()

    if (sanitized) {
      const { data: ftsData } = await supabaseAdmin
        .from('documents')
        .select('id, title, content')
        .textSearch('search_vector', sanitized, { type: 'websearch' })
        .limit(4)

      if (ftsData && ftsData.length > 0) {
        docs = ftsData
      }
    }

    // Fallback: grab recent docs if FTS found nothing
    if (docs.length === 0) {
      const { data: recent } = await supabaseAdmin
        .from('documents')
        .select('id, title, content')
        .order('created_at', { ascending: false })
        .limit(4)
      docs = recent ?? []
    }
  }

  const systemPrompt = buildSystemPrompt(docs)

  const result = streamText({
    model: anthropic('claude-sonnet-4-6'),
    system: systemPrompt,
    messages,
  })

  return result.toDataStreamResponse()
}
