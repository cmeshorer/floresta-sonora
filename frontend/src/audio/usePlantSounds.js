import { useCallback, useEffect, useRef, useState } from 'react'
import * as Tone from 'tone'
import { speciesForGenre } from '../forest/trackAppearance'

const SPECIES_CHORDS = {
  fern: ['C4', 'E4', 'G4', 'B4'],
  bromeliad: ['D4', 'F4', 'A4', 'C5'],
  orchid: ['F4', 'A4', 'C5', 'E5'],
  heliconia: ['G4', 'B4', 'D5', 'E5'],
  anthurium: ['A4', 'C5', 'E5', 'G5'],
  grass: ['C4', 'G4', 'D5', 'E5'],
  passionflower: ['E4', 'G4', 'B4', 'D5'],
  flower: ['C5', 'E5', 'G5'],
}

// Shared species identities for hover notes and lens chords.
const SPECIES_VOICES = {
  fern: { instrument: Tone.Synth, options: { oscillator: { type: 'sine' }, envelope: { attack: 0.18, decay: 0.2, sustain: 0.6, release: 1.2 } } },
  bromeliad: { instrument: Tone.FMSynth, options: { harmonicity: 3, modulationIndex: 2, envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 1.5 } } },
  orchid: { instrument: Tone.Synth, options: { oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.25, sustain: 0, release: 0.5 } } },
  heliconia: { instrument: Tone.Synth, options: { oscillator: { type: 'square' }, envelope: { attack: 0.04, decay: 0.15, sustain: 0.15, release: 0.4 } } },
  anthurium: { instrument: Tone.Synth, options: { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.2, decay: 0.3, sustain: 0.2, release: 0.8 } } },
  grass: { instrument: Tone.Synth, options: { oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.12, sustain: 0, release: 0.2 } } },
  passionflower: { instrument: Tone.AMSynth, options: { harmonicity: 2, envelope: { attack: 0.08, decay: 0.3, sustain: 0.3, release: 1.2 } } },
  flower: { instrument: Tone.FMSynth, options: { harmonicity: 2, modulationIndex: 1.5, envelope: { attack: 0.02, decay: 0.4, sustain: 0.15, release: 1.6 } } },
}

const SOUND = {
  notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'],
  volume: -22, duration: 0.6, cooldown: 0.18, voices: 8,
  daytime: { startHour: 6, endHour: 18 },
  night: {
    notes: ['C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4'],
    baseUrl: 'https://nbrosowsky.github.io/tonejs-instruments/samples/',
    volume: -16, attack: 0.12, release: 1.2, duration: 1.2, cooldown: 0.35,
  },
  lens: { duration: 0.8, velocity: 0.4, volume: -19 },
}

const NIGHT_INSTRUMENTS = {
  fern: { name: 'french-horn', samples: ['D3', 'A3', 'C4'], octave: 0 },
  bromeliad: { name: 'bassoon', samples: ['C3', 'G3', 'C4'], octave: 0 },
  orchid: { name: 'clarinet', samples: ['D3', 'F3', 'D4'], octave: 0 },
  heliconia: { name: 'trombone', samples: ['C3', 'F3', 'C4'], octave: 0 },
  anthurium: { name: 'trumpet', samples: ['F3', 'C4', 'G4'], octave: 0 },
  grass: { name: 'flute', samples: ['C4', 'E4', 'C5'], octave: 1 },
  passionflower: { name: 'tuba', samples: ['F2', 'D3', 'F3'], octave: -1 },
  flower: { name: 'saxophone', samples: ['E3', 'G3', 'C4'], octave: 0 },
}

export function usePlantSounds() {
  const synth = useRef(null)
  const active = useRef(true)
  const mounted = useRef(false)
  const lastNote = useRef(-Infinity)
  const [enabled, setEnabled] = useState(true)
  const [error, setError] = useState('')
  const [loadingNight, setLoadingNight] = useState(false)

  const enableAudio = useCallback(async () => {
    if (!active.current) return
    try {
      await Tone.start()
      if (!mounted.current || !active.current) return
      if (!synth.current) {
        const voices = {}
        synth.current = voices
        setLoadingNight(true)
        let remaining = Object.keys(NIGHT_INSTRUMENTS).length
        for (const [species, instrument] of Object.entries(NIGHT_INSTRUMENTS)) {
          let settled = false
          const finishLoading = (failed = false) => {
            if (settled || !mounted.current || synth.current !== voices) return
            settled = true
            remaining--
            if (!remaining) setLoadingNight(false)
            if (failed) setError(`The nighttime ${instrument.name} could not load. Check your connection and restart to retry.`)
          }
          const sampler = new Tone.Sampler({
            urls: Object.fromEntries(instrument.samples.map((note) => [note, `${note}.mp3`])),
            baseUrl: `${SOUND.night.baseUrl}${instrument.name}/`,
            attack: SOUND.night.attack,
            release: SOUND.night.release,
            onload: () => finishLoading(),
            onerror: () => finishLoading(true),
          }).toDestination()
          sampler.volume.value = SOUND.night.volume
          voices[`night-${species}`] = sampler
        }
      }
      setError('')
    } catch (failure) {
      if (mounted.current) setError(`Could not enable plant sounds: ${failure.message}`)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    active.current = true
    // Try immediately; browsers that block autoplay can unlock on a click or key.
    enableAudio()
    const unlock = () => {
      if (!synth.current || Tone.getContext().state !== 'running') enableAudio()
    }
    document.addEventListener('click', unlock, true)
    document.addEventListener('keydown', unlock, true)
    return () => {
      mounted.current = false
      active.current = false
      document.removeEventListener('click', unlock, true)
      document.removeEventListener('keydown', unlock, true)
      if (synth.current) Object.values(synth.current).forEach((voice) => voice.dispose())
      synth.current = null
    }
  }, [enableAudio])

  function toggleSound() {
    active.current = !active.current
    setEnabled(active.current)
    if (active.current) enableAudio()
    else if (synth.current) Object.values(synth.current).forEach((voice) => voice.releaseAll())
  }

  const playPlant = useCallback((track, hour) => {
    if (!active.current || !synth.current || Tone.getContext().state !== 'running') return
    const now = Tone.now()
    const daytime = hour >= SOUND.daytime.startHour && hour < SOUND.daytime.endHour
    if (now - lastNote.current < (daytime ? SOUND.cooldown : SOUND.night.cooldown)) return
    // A stable note per song, chosen from a gentle C-major pentatonic palette.
    const seed = Array.from(`${track.name ?? ''}${track.artist ?? ''}`)
      .reduce((sum, character) => sum + character.codePointAt(0), 0)
    const species = speciesForGenre(track.genre)
    if (!daytime) {
      const instrument = NIGHT_INSTRUMENTS[species] ?? NIGHT_INSTRUMENTS.flower
      const sampler = synth.current[`night-${species}`] ?? synth.current['night-flower']
      if (!sampler.loaded) return
      const note = SOUND.night.notes[seed % SOUND.night.notes.length]
      const pitchedNote = note.replace(/\d+$/, (octave) => Number(octave) + instrument.octave)
      sampler.triggerAttackRelease(pitchedNote, SOUND.night.duration, now, 0.65)
      lastNote.current = now
      return
    }
    const key = `hover-${species}-day`
    if (!synth.current[key]) {
      const { instrument, options } = SPECIES_VOICES[species] ?? SPECIES_VOICES.flower
      const envelope = { ...options.envelope }
      const voice = new Tone.PolySynth(instrument, { ...options, envelope }).toDestination()
      voice.volume.value = SOUND.volume
      voice.maxPolyphony = SOUND.voices
      synth.current[key] = voice
    }
    const voice = synth.current[key]
    voice.triggerAttackRelease(SOUND.notes[seed % SOUND.notes.length], SOUND.duration, now, 0.65)
    lastNote.current = now
  }, [])

  const playLens = useCallback(async (track, hour) => {
    await enableAudio()
    if (!active.current || !synth.current || Tone.getContext().state !== 'running') return
    const species = speciesForGenre(track.genre)
    const chord = SPECIES_CHORDS[species] ?? SPECIES_CHORDS.flower
    const daytime = hour >= SOUND.daytime.startHour && hour < SOUND.daytime.endHour
    if (!daytime) {
      const instrument = NIGHT_INSTRUMENTS[species] ?? NIGHT_INSTRUMENTS.flower
      const sampler = synth.current[`night-${species}`] ?? synth.current['night-flower']
      if (!sampler.loaded) return
      const nightChord = chord.map((note) =>
        note.replace(/\d+$/, (octave) => Number(octave) - 1 + instrument.octave))
      sampler.triggerAttackRelease(nightChord, SOUND.night.duration, Tone.now(), SOUND.lens.velocity)
      return
    }
    const key = `lens-${species}`
    if (!synth.current[key]) {
      const { instrument, options } = SPECIES_VOICES[species] ?? SPECIES_VOICES.flower
      const voice = new Tone.PolySynth(instrument, options).toDestination()
      voice.volume.value = SOUND.lens.volume
      voice.maxPolyphony = SOUND.voices
      synth.current[key] = voice
    }
    synth.current[key].triggerAttackRelease(chord, SOUND.lens.duration, Tone.now(), SOUND.lens.velocity)
  }, [enableAudio])

  return { enabled, toggleSound, playPlant, playLens, error, loadingNight }
}
