'use client'

import { useState, useCallback } from 'react'

type Props = {
  onResults: (results: unknown[]) => void
  onLoading: (loading: boolean) => void
}

export default function SearchBar({ onResults, onLoading }: Props) {
  const [query, setQuery] = useState('')

  const search = useCallback(
    async (q: string) => {
      onLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
        const data = await res.json()
        onResults(Array.isArray(data) ? data : [])
      } catch {
        onResults([])
      } finally {
        onLoading(false)
      }
    },
    [onResults, onLoading]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    // Debounce: wait 300ms after typing stops
    const timer = setTimeout(() => search(val), 300)
    return () => clearTimeout(timer)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    search(query)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search SOPs by keyword, topic, or procedure name…"
          className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 bg-white shadow-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-base"
        />
      </div>
    </form>
  )
}
