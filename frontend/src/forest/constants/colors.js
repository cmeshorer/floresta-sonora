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
  background: { page: '#f5f0e5', lens: '#fcf8ed' },
  text: { primary: '#314d40' },
  plant: { stem: '#476b50', flowerCenter: '#c49b50' },
  shadow: { lens: '#243e3740' },
  palettes: { decades: decadePalettes, fallback: neutralPalette },
}
