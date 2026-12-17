import { useEffect, useRef } from 'react'
import ForestCanvas from './ForestCanvas'
import ForestSummary from './ForestSummary'
import { normalizeGenre, speciesLabel } from '../forest/trackAppearance'

export default function Rainforest({ tracks, insights, onRestart }) {
  const heading = useRef(null)
  const genres = [...new Set(tracks.map((track) =>
    normalizeGenre(track.genre) || 'unknown'))].sort()
  useEffect(() => { heading.current.focus() }, [])
  return <section className="forest-scene" aria-labelledby="forest-title">
    <div className="forest-stage">
    <ForestCanvas tracks={tracks} />
    <footer className="forest-controls">
    <div className="forest-guides">
    <ForestSummary insights={insights} />
    <details><summary>Songs in this forest</summary>
      <ul>{tracks.map((track, index) => <li key={index}>{track.name} — {track.artist}</li>)}</ul>
    </details>
    <details className="genre-legend">
      <summary>Genre legend</summary>
      <ul>{genres.map((genre) => <li key={genre}>
        <span className="genre-name">{genre}</span>
        <span>{speciesLabel(genre)}</span>
      </li>)}</ul>
      <p>Leaf and flower colors represent release decades.</p>
    </details>
    </div>
    <button type="button" onClick={onRestart}>Choose another playlist</button>
    </footer>
    </div>
    <header className="forest-heading">
      <p className="eyebrow">Your musical sanctuary</p>
      <h1 id="forest-title" ref={heading} tabIndex={-1}>Floresta Sonora</h1>
      <p>{tracks.length} songs have taken root.</p>
    </header>
  </section>
}
