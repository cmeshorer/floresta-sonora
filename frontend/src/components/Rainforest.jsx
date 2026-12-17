import { useEffect, useRef } from 'react'
import ForestCanvas from './ForestCanvas'
import ForestSummary from './ForestSummary'
import { usePlantSounds } from '../audio/usePlantSounds'
import { normalizeGenre, speciesLabel } from '../forest/trackAppearance'

export default function Rainforest({ tracks, insights, onRestart, playButtonSound }) {
  const { enabled, toggleSound, playPlant, playLens, error, loadingNight } = usePlantSounds()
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
    <ForestCanvas tracks={tracks} onPlantHover={playPlant} onLensOpen={playLens} />
    <footer className="forest-controls">
    <button className="forest-restart" type="button" onClick={onRestart}>Restart</button>
    <div className="forest-guides" ref={guides}>
    <button className="forest-sound" type="button" aria-pressed={enabled}
      aria-label={enabled ? 'Mute plant sounds' : 'Enable plant sounds'}
      title={enabled ? 'Mute plant sounds' : 'Enable plant sounds'} onClick={() => {
        playButtonSound('sound')
        toggleSound()
      }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4Z" />
        {enabled ? <>
          <path d="M15 8a6 6 0 0 1 0 8" />
          <path d="M18 5a10 10 0 0 1 0 14" />
        </> : <path d="m16 9 5 6m0-6-5 6" />}
      </svg>
    </button>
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
      {loadingNight && <p role="status">Loading nighttime instruments…</p>}
      {error && <p role="alert">{error}</p>}
    </header>
  </section>
}
