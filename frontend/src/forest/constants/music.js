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
    byGenre: {
      jazz: 'fern', 'bossa nova': 'bromeliad',
      soul: 'orchid', 'r&b': 'orchid', blues: 'orchid',
      funk: 'heliconia', samba: 'heliconia', latin: 'heliconia',
      'hip-hop': 'anthurium', 'hip hop': 'anthurium', rap: 'anthurium',
      ambient: 'grass', classical: 'grass', instrumental: 'grass',
      electronic: 'passionflower', electronica: 'passionflower',
      disco: 'passionflower', house: 'passionflower', techno: 'passionflower',
      experimental: 'passionflower',
      rock: 'anthurium', alternative: 'anthurium', pop: 'orchid', folk: 'grass',
    },
    fallback: 'flower',
    labels: {
      fern: 'Fern', bromeliad: 'Bromeliad', flower: 'Wildflower',
      orchid: 'Orchid', heliconia: 'Heliconia', anthurium: 'Anthurium',
      grass: 'Feather grass', passionflower: 'Passionflower',
    },
  },
  communities: { positions: communities, fallback: clearing },
  duration: { min: 90, max: 600, fallback: 270, minHeight: 0.45 },
}
