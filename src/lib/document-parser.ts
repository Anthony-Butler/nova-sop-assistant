import mammoth from 'mammoth'

export type ParsedDocument = {
  title: string
  content: string
}

export async function parseDocument(
  buffer: Buffer,
  filename: string
): Promise<ParsedDocument> {
  const ext = filename.split('.').pop()?.toLowerCase()
  const title = filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())

  if (ext === 'txt') {
    const content = buffer.toString('utf-8').trim()
    if (!content) throw new Error('File appears to be empty.')
    return { title, content }
  }

  if (ext === 'docx') {
    const result = await mammoth.extractRawText({ buffer })
    const content = result.value.trim()
    if (!content) throw new Error('Could not extract text from this .docx file.')
    return { title, content }
  }

  if (ext === 'doc') {
    throw new Error(
      'Legacy .doc files are not supported. Please open the file in Word and save it as .docx, then upload again.'
    )
  }

  throw new Error(`Unsupported file type ".${ext}". Please upload a .txt or .docx file.`)
}
