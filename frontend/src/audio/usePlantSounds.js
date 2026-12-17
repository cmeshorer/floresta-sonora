import { useCallback, useEffect, useRef, useState } from 'react'
import * as Tone from 'tone'

const SOUND = {
  notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'],
  volume: -22, duration: 0.6, cooldown: 0.18, voices: 8,
  envelope: { attack: 0.08, decay: 0.3, sustain: 0.25, release: 1.4 },
}

export function usePlantSounds() {
  const synth = useRef(null)
  const active = useRef(false)
  const mounted = useRef(false)
  const lastNote = useRef(-Infinity)
  const [enabled, setEnabled] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      active.current = false
      synth.current?.dispose()
      synth.current = null
    }
  }, [])

  async function toggleSound() {
    if (active.current) {
      active.current = false
      synth.current?.releaseAll()
      setEnabled(false)
      return
    }
    try {
      await Tone.start()
      if (!mounted.current) return
      if (!synth.current) {
        synth.current = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' }, envelope: SOUND.envelope,
        }).toDestination()
        synth.current.volume.value = SOUND.volume
        synth.current.maxPolyphony = SOUND.voices
      }
      active.current = true
      setEnabled(true)
      setError('')
    } catch (failure) {
      if (mounted.current) setError(`Could not enable plant sounds: ${failure.message}`)
    }
  }

  const playPlant = useCallback((track) => {
    if (!active.current || !synth.current || Tone.getContext().state !== 'running') return
    const now = Tone.now()
    if (now - lastNote.current < SOUND.cooldown) return
    // A stable note per song, chosen from a gentle C-major pentatonic palette.
    const seed = Array.from(`${track.name ?? ''}${track.artist ?? ''}`)
      .reduce((sum, character) => sum + character.codePointAt(0), 0)
    synth.current.triggerAttackRelease(SOUND.notes[seed % SOUND.notes.length], SOUND.duration, now, 0.65)
    lastNote.current = now
  }, [])

  return { enabled, toggleSound, playPlant, error }
}
