import { useEffect, useRef } from 'react'
import ForestCanvas from './ForestCanvas'

export default function Rainforest({ tracks, onRestart }) {
  const heading = useRef(null)
  useEffect(() => { heading.current.focus() }, [])
  return <section aria-labelledby="forest-title">
    <h2 id="forest-title" ref={heading} tabIndex={-1}>Your rainforest</h2>
    <p>{tracks.length} songs have taken root.</p>
    <ForestCanvas tracks={tracks} />
    <details><summary>Songs in this forest</summary>
      <ul>{tracks.map((track, index) => <li key={index}>{track.name} — {track.artist}</li>)}</ul>
    </details>
    <button type="button" onClick={onRestart}>Choose another playlist</button>
  </section>
}
