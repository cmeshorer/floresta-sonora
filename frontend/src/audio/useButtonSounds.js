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
      instruments.current?.click.dispose()
      instruments.current = null
    }
  }, [])

  async function playButtonSound(button) {
    try {
      await Tone.start()
      if (!mounted.current) return
      if (!instruments.current) {
        // Create voices only after the browser's audio context is running.
        let menu
        const menuReady = new Promise((resolve, reject) => {
          menu = new Tone.Sampler({
            urls: { C4: 'C4.mp3', E4: 'E4.mp3', C5: 'C5.mp3' },
            baseUrl: 'https://nbrosowsky.github.io/tonejs-instruments/samples/flute/',
            attack: 0.03,
            release: 0.6,
            onload: resolve,
            onerror: () => reject(new Error('Flute samples could not load. Check your connection and refresh.')),
          }).toDestination()
        })
        // Loading may fail before a menu is clicked; report it when playback is requested.
        menuReady.catch(() => {})
        const restart = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.02, decay: 0.25, sustain: 0, release: 0.4 },
        }).toDestination()
        menu.volume.value = -18
        restart.volume.value = -18
        const click = new Tone.Synth({
          volume: -12,
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.003, decay: 0.08, sustain: 0.2, release: 0.12 },
        }).toDestination()
        instruments.current = { menu, menuReady, restart, click }
      }
      if (button === 'sound') {
        instruments.current.click.triggerAttackRelease('C5', 0.1, Tone.now())
        setAudioError('')
        return
      }
      const current = instruments.current
      if (button !== 'restart') await current.menuReady
      if (!mounted.current || instruments.current !== current) return
      const synth = button === 'restart' ? current.restart : current.menu
      synth.triggerAttackRelease(CHORDS[button], button === 'restart' ? '8n' : 0.45, Tone.now())
      setAudioError('')
    } catch (error) {
      if (mounted.current) setAudioError(`Could not play audio: ${error.message}`)
    }
  }

  return { playButtonSound, audioError }
}
