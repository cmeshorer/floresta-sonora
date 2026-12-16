// Artistic relationships, not a strict classification. Coordinates are fractions
// of the canvas; each point is the center of a genre's patch of ground.
const communities = {
  samba: { x: 0.16, y: 0.34, label: 'Samba' },
  'bossa nova': { x: 0.38, y: 0.34, label: 'Bossa Nova' },
  jazz: { x: 0.38, y: 0.61, label: 'Jazz' },
  blues: { x: 0.16, y: 0.61, label: 'Blues' },
  soul: { x: 0.60, y: 0.48, label: 'Soul' },
  funk: { x: 0.81, y: 0.61, label: 'Funk' },
  disco: { x: 0.81, y: 0.34, label: 'Disco' },
  'hip-hop': { x: 0.81, y: 0.88, label: 'Hip-Hop' },
  electronic: { x: 0.59, y: 0.88, label: 'Electronic' },
  ambient: { x: 0.37, y: 0.88, label: 'Ambient' },
  experimental: { x: 0.16, y: 0.88, label: 'Experimental' },
}
const clearing = { x: 0.60, y: 0.24, label: 'Other / unknown' }


export const MUSIC = {
  species: {
    byGenre: { jazz: 'fern', 'bossa nova': 'bromeliad' },
    fallback: 'flower',
    labels: { fern: 'Fern', bromeliad: 'Bromeliad', flower: 'Flowering plant' },
  },
  communities: { positions: communities, fallback: clearing },
  duration: { min: 90, max: 600, fallback: 270, minHeight: 0.45 },
}
