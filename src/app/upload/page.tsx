import type { Metadata } from 'next'
import Link from 'next/link'
import FileUploader from '@/components/FileUploader'

export const metadata: Metadata = {
  title: 'Upload SOP — Nova',
}

export default function UploadPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to SOPs
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Upload SOPs</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload your Standard Operating Procedures. Nova will index them for search and AI assistance.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <FileUploader />
      </div>

      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-sm font-medium text-amber-800 mb-1">Tips for best results</p>
        <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
          <li>Use descriptive file names — they become the SOP title</li>
          <li>Supported formats: <strong>.txt</strong> and <strong>.docx</strong></li>
          <li>Have a .doc file? Open it in Word → File → Save As → .docx</li>
          <li>Keep each file focused on one procedure or topic</li>
        </ul>
      </div>
    </div>
  )
}
