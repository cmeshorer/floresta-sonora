export async function analyzePlaylist(file) {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/analyze', { method: 'POST', body })
  const result = await response.json().catch(() => null)

  if (!response.ok) {
    const detail = result?.detail
    const message = typeof detail === 'string' ? detail
      : Array.isArray(detail) ? detail.map((item) => item.msg).join('; ')
      : 'Upload failed. Please try again.'
    throw new Error(message)
  }
  if (!Array.isArray(result?.tracks) || !result.tracks.length) {
    throw new Error('The server returned no tracks. Please try another CSV.')
  }
  return { tracks: result.tracks, insights: result.insights }
}
