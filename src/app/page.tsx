'use client'

import { useState, useEffect, useCallback } from 'react'
import SearchBar from '@/components/SearchBar'
import DocumentCard from '@/components/DocumentCard'
import ChatInterface from '@/components/ChatInterface'

type Doc = {
  id: string
  title: string
  filename: string
  file_type: string
  category: string | null
  created_at: string
}

export default function HomePage() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [showChat, setShowChat] = useState(false)

  const loadDocs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/documents')
      const data = await res.json()
      setDocs(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDocs()
  }, [loadDocs])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this SOP? This cannot be undone.')) return
    await fetch(`/api/documents/${id}`, { method: 'DELETE' })
    setDocs((prev) => prev.filter((d) => d.id !== id))
  }

  const handleSearchResults = (results: unknown[]) => {
    setDocs(results as Doc[])
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Team SOP Library</h1>
        <p className="text-gray-500 text-base">
          Search your procedures, or ask Nova to walk you through any task.
        </p>
      </div>

      {/* Search + Ask Nova */}
      <div className="flex flex-col items-center gap-4 mb-10">
        <SearchBar onResults={handleSearchResults} onLoading={setSearchLoading} />
        <button
          onClick={() => setShowChat(!showChat)}
          className={`flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-xl transition-colors ${
            showChat
              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
              : 'bg-white border border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600'
          }`}
        >
          <div className="w-5 h-5 rounded-full bg-current/10 flex items-center justify-center">
            <span className={`text-xs font-bold ${showChat ? 'text-white' : 'text-indigo-600'}`}>N</span>
          </div>
          {showChat ? 'Hide Nova' : 'Ask Nova'}
        </button>
      </div>

      {/* AI Chat Panel */}
      {showChat && (
        <div className="mb-10 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden h-[480px]">
          <div className="bg-indigo-600 px-4 py-3 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="text-white text-sm font-medium">Nova — AI SOP Assistant</span>
            <span className="ml-auto text-xs text-indigo-200">Searches all your SOPs</span>
          </div>
          <ChatInterface />
        </div>
      )}

      {/* Document Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-700">
            {searchLoading ? 'Searching…' : `${docs.length} SOP${docs.length !== 1 ? 's' : ''}`}
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
                <div className="flex gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-gray-100 rounded w-full mt-4" />
              </div>
            ))}
          </div>
        ) : docs.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-600">No SOPs found</p>
            <p className="text-xs text-gray-400 mt-1">Upload your first SOP to get started</p>
            <a
              href="/upload"
              className="inline-block mt-4 text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Upload SOP
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <DocumentCard key={doc.id} {...doc} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
