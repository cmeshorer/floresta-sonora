import { useEffect, useRef } from 'react'
import ForestCanvas from './ForestCanvas'
import ForestSummary from './ForestSummary'
import { normalizeGenre, speciesLabel } from '../forest/trackAppearance'

export default function Rainforest({ tracks, insights, onRestart, playButtonSound }) {
  const heading = useRef(null)
  const guides = useRef(null)
  const genres = [...new Set(tracks.map((track) =>
    normalizeGenre(track.genre) || 'unknown'))].sort()
  useEffect(() => { heading.current.focus() }, [])
  useEffect(() => {
    function closeOutsideMenus(event) {
      for (const menu of guides.current.querySelectorAll('details[open]')) {
        if (!menu.contains(event.target)) {
          menu.open = false
          // Consume canvas clicks used to dismiss a menu before p5 handles them.
          if (event.target.closest('.forest-canvas')) event.preventDefault()
        }
      }
    }
    document.addEventListener('click', closeOutsideMenus, true)
    return () => document.removeEventListener('click', closeOutsideMenus, true)
  }, [])
  return <section className="forest-scene" aria-labelledby="forest-title">
    <div className="forest-stage">
    <ForestCanvas tracks={tracks} />
    <footer className="forest-controls">
    <button className="forest-restart" type="button" onClick={onRestart}>Restart</button>
    <div className="forest-guides" ref={guides}>
    <details className="genre-legend">
      <summary onClick={() => playButtonSound('legend')}>Legend</summary>
      <div className="forest-menu-panel">
      <ul>{genres.map((genre) => <li key={genre}>
        <span className="genre-name">{genre}</span>
        <span>{speciesLabel(genre)}</span>
      </li>)}</ul>
      <p>Leaf and flower colors represent release decades.</p>
      </div>
    </details>
    <ForestSummary insights={insights} onPlaySound={() => playButtonSound('dna')} />
    <details><summary onClick={() => playButtonSound('songs')}>Songs</summary>
      <div className="forest-menu-panel">
      <ul>{tracks.map((track, index) => <li key={index}>{track.name} — {track.artist}</li>)}</ul>
      </div>
    </details>
    </div>
    </footer>
    </div>
    <header className="forest-heading">
      <p className="eyebrow">Your musical sanctuary</p>
      <h1 id="forest-title" ref={heading} tabIndex={-1}>Floresta Sonora</h1>
      <p>{tracks.length} songs have taken root.</p>
    </header>
  </section>
}
