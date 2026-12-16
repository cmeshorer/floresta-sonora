import { useEffect, useRef, useState } from 'react'

export default function UploadScreen({ onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const request = useRef(null)
  const picker = useRef(null)
  useEffect(() => {
    picker.current.focus()
    return () => request.current?.abort()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (request.current || !picker.current.files.length) return
    const body = new FormData()
    body.append('file', picker.current.files[0])
    const controller = new AbortController()
    request.current = controller
    let timedOut = false
    const timeout = setTimeout(() => { timedOut = true; controller.abort() }, 30000)
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/analyze', { method: 'POST', body, signal: controller.signal })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        const detail = result?.detail
        throw new Error(typeof detail === 'string' ? detail
          : Array.isArray(detail) ? detail.map((item) => item.msg).join('; ')
          : 'Upload failed. Please try again.')
      }
      if (!Array.isArray(result?.tracks) || !result.tracks.length) {
        throw new Error('The server returned no tracks. Please try another CSV.')
      }
      onSuccess(result.tracks)
    } catch (failure) {
      if (controller.signal.aborted && !timedOut) return
      setError(timedOut ? 'The upload took too long. Please try again.'
        : failure instanceof TypeError ? 'Could not reach the server. Check that FastAPI is running.'
        : failure.message)
      setLoading(false)
    } finally {
      clearTimeout(timeout)
      request.current = null
    }
  }

  return <section>
    <h2>Grow a forest from your music.</h2>
    <p>Every song becomes a plant. Bring a playlist and step inside.</p>
    <form onSubmit={handleSubmit} aria-busy={loading}>
      <label htmlFor="playlist">Choose your playlist CSV</label>
      <p id="file-help">A semicolon-separated CSV with Name, Artist, Album, Genre, Year and Duration.</p>
      <input ref={picker} id="playlist" type="file" accept=".csv,text/csv"
        aria-describedby="file-help" required disabled={loading} />
      <button type="submit" disabled={loading}>Grow my rainforest</button>
    </form>
    {loading && <p role="status"><span className="spinner" aria-hidden="true" />Growing your rainforest…</p>}
    {error && <p id="error" role="alert">{error}</p>}
  </section>
}
