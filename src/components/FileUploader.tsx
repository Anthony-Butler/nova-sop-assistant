'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'

type UploadStatus = 'idle' | 'uploading' | 'done' | 'error'

type FileEntry = {
  file: File
  status: UploadStatus
  error?: string
  docId?: string
}

export default function FileUploader() {
  const router = useRouter()
  const [entries, setEntries] = useState<FileEntry[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const updateEntry = (index: number, updates: Partial<FileEntry>) => {
    setEntries((prev) => prev.map((e, i) => (i === index ? { ...e, ...updates } : e)))
  }

  const uploadFile = useCallback(async (file: File, index: number) => {
    updateEntry(index, { status: 'uploading' })
    const form = new FormData()
    form.append('file', file)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) {
        updateEntry(index, { status: 'error', error: data.error ?? 'Upload failed' })
      } else {
        updateEntry(index, { status: 'done', docId: data.id })
      }
    } catch {
      updateEntry(index, { status: 'error', error: 'Network error — please try again' })
    }
  }, [])

  const addFiles = useCallback(
    (files: File[]) => {
      const allowed = ['txt', 'docx', 'doc']
      const valid = files.filter((f) => {
        const ext = f.name.split('.').pop()?.toLowerCase()
        return ext && allowed.includes(ext)
      })
      if (valid.length === 0) return

      setEntries((prev) => {
        const startIndex = prev.length
        const newEntries: FileEntry[] = valid.map((f) => ({ file: f, status: 'idle' }))
        // Start uploads after state settles
        setTimeout(() => {
          newEntries.forEach((_, i) => uploadFile(valid[i], startIndex + i))
        }, 0)
        return [...prev, ...newEntries]
      })
    },
    [uploadFile]
  )

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files))
  }

  const doneCount = entries.filter((e) => e.status === 'done').length
  const allDone = entries.length > 0 && entries.every((e) => e.status === 'done' || e.status === 'error')

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".txt,.doc,.docx"
          className="hidden"
          onChange={handleInputChange}
        />
        <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-7 h-7 text-indigo-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
            />
          </svg>
        </div>
        <p className="text-base font-semibold text-gray-700">
          {isDragging ? 'Drop files here' : 'Drag & drop SOP files here'}
        </p>
        <p className="text-sm text-gray-400 mt-1">or click to browse</p>
        <p className="text-xs text-gray-400 mt-3">Supports .txt and .docx · Max 10MB per file</p>
      </div>

      {/* File list */}
      {entries.length > 0 && (
        <div className="space-y-3">
          {entries.map((entry, i) => (
            <div
              key={i}
              className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 p-3"
            >
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{entry.file.name}</p>
                {entry.status === 'error' && (
                  <p className="text-xs text-red-500 mt-0.5">{entry.error}</p>
                )}
              </div>
              <div className="flex-shrink-0">
                {entry.status === 'idle' && (
                  <span className="text-xs text-gray-400">Queued</span>
                )}
                {entry.status === 'uploading' && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-indigo-600">Uploading…</span>
                  </div>
                )}
                {entry.status === 'done' && (
                  <div className="flex items-center gap-1.5 text-green-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    <span className="text-xs font-medium">Done</span>
                  </div>
                )}
                {entry.status === 'error' && (
                  <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {allDone && doneCount > 0 && (
        <button
          onClick={() => router.push('/')}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          View {doneCount} uploaded SOP{doneCount !== 1 ? 's' : ''} →
        </button>
      )}
    </div>
  )
}
