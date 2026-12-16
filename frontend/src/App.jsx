import { useState } from 'react'
import UploadScreen from './components/UploadScreen'
import Rainforest from './components/Rainforest'

export default function App() {
  const [tracks, setTracks] = useState(null)
  return <main className={tracks ? 'forest-page' : 'welcome-page'}>
    {!tracks && <header>
    <p className="eyebrow">A musical field journal</p>
    <h1>Floresta Sonora</h1>
    </header>}
    {tracks ? <Rainforest tracks={tracks} onRestart={() => setTracks(null)} />
      : <UploadScreen onSuccess={setTracks} />}
  </main>
}
