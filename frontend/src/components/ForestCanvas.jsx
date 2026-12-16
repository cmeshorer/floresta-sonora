import { useEffect, useRef } from 'react'
import p5 from 'p5'
import { createForestSketch } from '../forestSketch'

export default function ForestCanvas({ tracks }) {
  const container = useRef(null)
  useEffect(() => {
    const instance = new p5(createForestSketch(tracks, container.current), container.current)
    // Cleanup prevents duplicate canvases under React StrictMode.
    return () => instance.remove()
  }, [tracks])
  return <div className="forest-canvas" ref={container} />
}
