import Link from 'next/link'

type Props = {
  id: string
  title: string
  filename: string
  file_type: string
  category: string | null
  created_at: string
  onDelete?: (id: string) => void
}

const FILE_TYPE_COLORS: Record<string, string> = {
  txt: 'bg-gray-100 text-gray-600',
  docx: 'bg-blue-100 text-blue-700',
  doc: 'bg-blue-100 text-blue-700',
}

function FileIcon({ type }: { type: string }) {
  return (
    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
      <svg
        className="w-5 h-5 text-indigo-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        {type === 'txt' ? (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
          />
        ) : (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
          />
        )}
      </svg>
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DocumentCard({
  id,
  title,
  filename,
  file_type,
  category,
  created_at,
  onDelete,
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <FileIcon type={file_type} />
        <div className="flex-1 min-w-0">
          <Link
            href={`/docs/${id}`}
            className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-2 leading-snug"
          >
            {title}
          </Link>
          <p className="text-xs text-gray-400 mt-0.5 truncate">{filename}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full uppercase tracking-wide ${
              FILE_TYPE_COLORS[file_type] ?? 'bg-gray-100 text-gray-600'
            }`}
          >
            {file_type}
          </span>
          {category && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              {category}
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">{formatDate(created_at)}</span>
      </div>

      <div className="flex gap-2 pt-1 border-t border-gray-100">
        <Link
          href={`/docs/${id}`}
          className="flex-1 text-center text-xs font-medium text-indigo-600 hover:text-indigo-800 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
        >
          View
        </Link>
        <Link
          href={`/docs/${id}#chat`}
          className="flex-1 text-center text-xs font-medium text-gray-600 hover:text-gray-900 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Ask AI
        </Link>
        {onDelete && (
          <button
            onClick={() => onDelete(id)}
            className="text-xs font-medium text-red-400 hover:text-red-600 py-1.5 px-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  )
}
