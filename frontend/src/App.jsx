import { useState } from 'react'
import UploadScreen from './components/UploadScreen'
import Rainforest from './components/Rainforest'

export default function App() {
  const [analysis, setAnalysis] = useState(null)
  return <main className={analysis ? 'forest-page' : 'welcome-page'}>
    {!analysis && <header>
    <p className="eyebrow">A musical field journal</p>
    <h1>Floresta Sonora</h1>
    </header>}
    {analysis ? <Rainforest tracks={analysis.tracks} insights={analysis.insights} onRestart={() => setAnalysis(null)} />
      : <UploadScreen onSuccess={setAnalysis} />}
  </main>
}
