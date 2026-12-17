import { useEffect, useRef } from 'react'
import p5 from 'p5'
import { createForestSketch } from '../forestSketch'

export default function ForestCanvas({ tracks, onPlantHover, onLensOpen }) {
  const container = useRef(null)
  useEffect(() => {
    const instance = new p5(createForestSketch(tracks, container.current, onPlantHover, onLensOpen), container.current)
    const observer = new ResizeObserver(() => instance.windowResized?.())
    observer.observe(container.current)
    // Cleanup prevents duplicate canvases under React StrictMode.
    return () => {
      observer.disconnect()
      instance.remove()
    }
  }, [tracks, onPlantHover, onLensOpen])
  return <div className="forest-canvas" ref={container} />
}
