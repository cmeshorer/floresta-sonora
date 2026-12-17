import { useState } from 'react'
import UploadScreen from './components/UploadScreen'
import Rainforest from './components/Rainforest'
import { useButtonSounds } from './audio/useButtonSounds'

export default function App() {
  const [analysis, setAnalysis] = useState(null)
  // Keep the instruments alive while Restart returns to the upload screen.
  const { playButtonSound, audioError } = useButtonSounds()
  return <main className={analysis ? 'forest-page' : 'welcome-page'}>
    {!analysis && <header>
    <p className="eyebrow">A musical field journal</p>
    <h1>Floresta Sonora</h1>
    </header>}
    {analysis ? <Rainforest tracks={analysis.tracks} insights={analysis.insights}
      playButtonSound={playButtonSound} onRestart={() => {
        playButtonSound('restart')
        setAnalysis(null)
      }} />
      : <UploadScreen onSuccess={setAnalysis} />}
    {audioError && <p role="alert">{audioError}</p>}
  </main>
}
