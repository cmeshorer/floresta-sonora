import { useEffect, useRef, useState } from 'react'
import { analyzePlaylist } from '../api/analyzePlaylist'

export default function UploadScreen({ onSuccess }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const picker = useRef(null)
  useEffect(() => {
    picker.current.focus()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!file || loading) return
    setLoading(true)
    setError('')

    try {
      const analysis = await analyzePlaylist(file)
      onSuccess(analysis)
    } catch (failure) {
      setError(failure instanceof TypeError
        ? 'Could not reach the server. Check that FastAPI is running.'
        : failure.message)
    } finally {
      setLoading(false)
    }
  }

  return <section>
    <h2>Grow a forest from your music.</h2>
    <p>Every song becomes a plant. Bring a playlist and step inside.</p>
    <form onSubmit={handleSubmit} aria-busy={loading}>
      <label htmlFor="playlist">Choose your playlist CSV</label>
      <p id="file-help">A semicolon-separated CSV with Name, Artist, Album, Genre, Year and Duration.</p>
      <input ref={picker} id="playlist" type="file" accept=".csv,text/csv"
        onChange={(event) => setFile(event.target.files[0] ?? null)}
        aria-describedby="file-help" required disabled={loading} />
      <button type="submit" disabled={loading}>Grow my rainforest</button>
    </form>
    {loading && <p role="status"><span className="spinner" aria-hidden="true" />Growing your rainforest…</p>}
    {error && <p id="error" role="alert">{error}</p>}
  </section>
}
