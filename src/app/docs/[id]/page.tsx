import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase'
import type { Document } from '@/lib/supabase'
import ChatInterface from '@/components/ChatInterface'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const { data } = await supabaseAdmin.from('documents').select('title').eq('id', id).single()
  return { title: data ? `${data.title} — Nova` : 'Document — Nova' }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

const FILE_TYPE_LABELS: Record<string, string> = {
  txt: 'Plain Text',
  docx: 'Word Document',
  doc: 'Word Document',
}

export default async function DocPage({ params }: Props) {
  const { id } = await params
  const { data: doc, error } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !doc) notFound()

  const document = doc as Document

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Back nav */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        All SOPs
      </Link>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Document content */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="border-b border-gray-100 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-gray-900 leading-snug">{document.title}</h1>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-xs text-gray-400">{document.filename}</span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs bg-indigo-50 text-indigo-600 font-medium px-2 py-0.5 rounded-full">
                      {FILE_TYPE_LABELS[document.file_type] ?? document.file_type.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs text-gray-400">Uploaded {formatDate(document.created_at)}</span>
                  </div>
                </div>
                {document.file_url && (
                  <a
                    href={document.file_url}
                    download
                    className="flex-shrink-0 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </a>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-6">
              <pre className="prose-doc text-sm text-gray-700 leading-relaxed font-sans">
                {document.content}
              </pre>
            </div>
          </div>
        </div>

        {/* Chat sidebar */}
        <div id="chat" className="lg:w-96 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden sticky top-20 h-[calc(100vh-7rem)]">
            <div className="bg-indigo-600 px-4 py-3 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-xs">N</span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">Ask Nova</p>
                <p className="text-indigo-200 text-xs">About this SOP</p>
              </div>
            </div>
            <ChatInterface documentId={document.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
