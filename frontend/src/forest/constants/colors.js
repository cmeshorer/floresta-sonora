// Each decade has leaf and flower colors; unknown years use a neutral palette.
const decadePalettes = {
  1950: { leaf: '#8b986a', flower: '#bf9a58' },
  1960: { leaf: '#7d9d79', flower: '#cfaaa0' },
  1970: { leaf: '#a09a59', flower: '#c88d50' },
  1980: { leaf: '#63958c', flower: '#b57896' },
  1990: { leaf: '#778b9c', flower: '#a598bc' },
  2000: { leaf: '#669b9a', flower: '#d1b879' },
  2010: { leaf: '#577c69', flower: '#bd8291' },
  2020: { leaf: '#96a780', flower: '#d1a183' },
}
const neutralPalette = { leaf: '#979b8c', flower: '#b8afa3' }

export const COLORS = {
  firefly: '#e5ef9b',
  daylight: {
    night: { sky: '#111b32', ink: '#e3e5ee', tint: '#899bd6', strength: 0.55 },
    dawn: { sky: '#e6c6bf', ink: '#493b50', tint: '#cda2b6', strength: 0.24 },
    day: { sky: '#f5f0e5', ink: '#314d40', tint: '#ffffff', strength: 0 },
    dusk: { sky: '#b98385', ink: '#30283f', tint: '#b68cae', strength: 0.32 },
  },
  background: { page: '#f5f0e5', lens: '#fcf8ed' },
  text: { primary: '#314d40', secondary: '#858585' },
  plant: { stem: '#476b50', flowerCenter: '#c49b50' },
  shadow: { lens: '#243e3740' },
  palettes: { decades: decadePalettes, fallback: neutralPalette },
}
