import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client-side Supabase instance (anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase instance (service_role — bypasses RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export type Document = {
  id: string
  title: string
  filename: string
  content: string
  file_type: string
  file_url: string | null
  category: string | null
  created_at: string
}

export type DocumentSummary = Omit<Document, 'content'>
