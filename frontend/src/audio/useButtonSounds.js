import { useEffect, useRef, useState } from 'react'
import * as Tone from 'tone'

const CHORDS = {
  legend: ['C4', 'E4', 'G4'],
  dna: ['D4', 'F4', 'A4'],
  songs: ['E4', 'G4', 'B4'],
  restart: ['C3', 'E3', 'G3'],
}

export function useButtonSounds() {
  const instruments = useRef(null)
  const mounted = useRef(false)
  const [audioError, setAudioError] = useState('')

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      instruments.current?.menu.dispose()
      instruments.current?.restart.dispose()
      instruments.current = null
    }
  }, [])

  async function playButtonSound(button) {
    try {
      await Tone.start()
      if (!mounted.current) return
      if (!instruments.current) {
        // Create voices only after the browser's audio context is running.
        const menu = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' },
          envelope: { attack: 0.06, decay: 0.2, sustain: 0.45, release: 0.9 },
        }).toDestination()
        const restart = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.02, decay: 0.25, sustain: 0, release: 0.4 },
        }).toDestination()
        menu.volume.value = -12
        restart.volume.value = -12
        instruments.current = { menu, restart }
      }
      const synth = button === 'restart' ? instruments.current.restart : instruments.current.menu
      synth.triggerAttackRelease(CHORDS[button], '8n', Tone.now())
      setAudioError('')
    } catch (error) {
      if (mounted.current) setAudioError(`Could not play audio: ${error.message}`)
    }
  }

  return { playButtonSound, audioError }
}
