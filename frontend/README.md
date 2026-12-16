# 🌿🎶 Floresta Sonora

*A playlist grows into a Brazilian rainforest, one song at a time.*

The forest unfolds across the pages of a botanical field journal. A long song rises above its neighbors. Two tracks from the same album grow side by side. As the pointer brushes past a flower, its petals open, the song title appears and a note rings out. 🌺

**🌱 Status** — The React frontend uploads CSVs to the playlist API and draws one plant per track using p5.js: eight silhouettes selected by genre, including ferns, bromeliads, orchids, heliconias, anthuriums, feather grass, passionflowers and fallback wildflowers. Plants grow in loose genre communities, with duration-based heights and decade palettes. The sections below describe the broader artistic vision; setup instructions follow.

## 🎨 Art direction

**Depth and atmosphere:** plants occupy three depth layers. Distant plants are smaller and more transparent; foreground plants stay larger and clearer. Fireflies gradually appear after dusk, drift and glow at night, then fade at dawn. Reduced-motion mode disables particle movement/pulsing while keeping static nighttime lights. These are 2D depth effects, not 3D geometry.

The forest fills the entire viewport with no outer frame or reserved header space. Plants extend from near the top edge to the bottom, behind the floating title and controls. A collapsible genre legend sits beside “Songs in this forest,” identifying each genre's plant silhouette; colors represent decades. Genre preferences guide placement without circular boundaries or ground shading. The canvas resizes with the browser, including on small screens.

Fine leaf veins and translucent layers of emerald, ochre and dusty pink give the forest the quiet warmth of a hand-painted botanical illustration on paper. Stems bend slightly and neighboring leaves overlap. Song labels stay hidden until a visitor explores a plant.

## 🌱 How a song becomes a plant

**Implemented:** genre selects the silhouette, duration scales its height, and decade sets its palette. Durations from 90 to 600 seconds map to 45–100% height, anchored at the roots; values outside that range are clamped. Missing or invalid durations default to 270 seconds. Decades from the 1950s through the 2020s have distinct leaf/flower palettes; missing or unsupported years use neutral colors. Other mappings below remain planned.

Each entry in the API's `tracks` array grows into one plant. The same playlist can contain several plants for the same song if the CSV has repeated rows.

| Track field | Botanical feature | How it appears |
|---|---|---|
| 🎵 `name` | Plant label | The title appears when the flower opens. |
| 🎤 `artist` | Family resemblance | Songs by the same artist share a leaf-vein pattern. |
| 💿 `album` | Cluster | Tracks from the same artist and album grow together. |
| 🌴 `genre` | Species | Each genre has a distinct silhouette, such as a fern, bromeliad or heliconia. |
| 🎨 `year` | Color | Each release decade has its own palette. |
| 📏 `duration` | Height | Longer tracks grow taller stems, scaled to fit the canvas. |
| 🍃 `size_bytes` | Leaf width | Larger files grow broader leaves. Optional. |
| 🌸 `plays` | Flower count | More plays grow more blooms. Optional. |

Songs without a release year take on neutral colors. Missing or unfamiliar genres grow as the default species. Each species has a default leaf width and flower count for tracks with missing file sizes or play counts. A track with zero plays starts as a closed bud. 🌷

## 🗺️ Musical communities

The forest groups related genres into neighboring clusters. Samba grows near Bossa Nova, Jazz near Bossa Nova and Soul, and Funk near Soul and Hip-Hop. Ambient grows beside Electronic and Experimental. These manually chosen relationships express an artistic interpretation, not a strict classification.

Staggered planting positions cover the whole canvas, including its edges. Edge plants are deliberately cropped at the sides, top and bottom, suggesting a forest that continues beyond the screen. Each genre chooses available positions nearest its preferred center, preserving loose relationships while filling the scene. The layout stays stable on redraw and adapts when the window resizes. Missing or unfamiliar genres use an “Other / unknown” center. The centered title floats above the plants without reserving a separate header area. Album clusters and swaying leaves remain future ideas. 🌬️

## ☀️ From daylight to fireflies 🌙

**Implemented:** a full 24-hour cycle lasts two real minutes and starts at noon. After 30 seconds it reaches dusk, after 60 seconds midnight, after 90 seconds dawn, and after 120 seconds noon again.

The canvas background, foliage and flowers gradually shift between warm daylight, rose-colored twilight and indigo night. Floating text and controls change colors to stay readable. The cycle runs without an on-screen clock. Decade palettes remain the underlying plant colors; the lens keeps its paper background for reading.

Cycle timing lives in `ANIMATION.daylight`; the four lighting palettes live in `COLORS.daylight`. Fireflies are implemented; manual controls and sound changes remain future ideas.

## 🦋 Interaction and sound

**Implemented motion:** plants sprout in a staggered sequence over roughly four seconds, then sway gently at different phases. Flowering plants open their petals on hover; bromeliad bracts widen, while ferns retain their leaf silhouette. Click or tap a plant to open its DNA lens; hover alone only opens the flower. Hover detection follows growth and wind transforms. Reduced-motion preferences show fully grown plants without wind and apply hover changes immediately.

- 🌺 Hovering over a plant or tapping it opens the flower and reveals the song, artist and album.
- 🎧 A click or tap enables audio. Each species has its own sound.
- 🎹 A plant plays one note when the pointer enters it. The next note waits until the pointer leaves and returns.
- 🎼 The release decade sets the pitch range and the song duration shapes the length of the note. Moving between plants creates an improvised melody.

## 🧬 Musical DNA

**Current prototype:** click or tap a plant to reveal a circular lens with a pale version of its species silhouette. The complete song title appears above it, each leaf carries one release-decade label in its leaf color, and a single duration phrase reads vertically along the stem. This replaces repeated characters with readable values. The lens stays within the canvas and scales down on smaller screens. Click anywhere on the page to close the lens, or press Escape while the canvas is focused. A subsequent click on a plant opens its lens. Sound remains a future experiment.

At rest, each plant looks like a botanical illustration. On hover, its flower opens and its leaves, veins or silhouette gradually reveal letters, numbers and symbols drawn from the song's metadata. The plant keeps its recognizable shape and color while revealing the music that created it. A note accompanies the transformation once audio is enabled. 🌿🎵

When the pointer leaves, the typography dissolves back into organic vegetation. The first experiment can reveal a short title or year along a single leaf. Later explorations could use text along curves, point sampling, shape masks or particles to fill more of the silhouette, with interpolation making the transition gentle.

## 🛠️ Implementation plan

The frontend uses React for screens and upload state, CSS for styling, and p5.js instance mode for drawing. The sketch lives in `src/forestSketch.js`; React components host the canvas and manage interaction with the API.

1. ✏️ **First plant** — The sketch draws a fictional track as a curved stem, two leaves and a flower. Bézier curves trace the leaf edges.
2. 🌿 **Small grove** — The sketch assigns each plant a species, height, palette and position before the animation begins.
3. 🐝 **Flowering** — When the pointer enters a flower, the petals unfurl to reveal the song label.
4. 📂 **Playlist upload** — The frontend sends the CSV in the `file` field of a multipart `POST /analyze` request. It draws plants from `tracks`, displays `total_songs` and builds the summary from `insights`. Validation errors appear beside the file picker.
5. 🎶 **Sound** — The first prototype plays a single tone. Later versions introduce distinct timbres and overlapping notes.
6. 🌙 **Lighting** — The day/night switch gradually shifts the forest palette and softens the sound.

## 💡 Inspiration

- ⛵ [Zig-Zag](https://www.zig-zag.fm/) inspired the freedom to wander through music and choose a path through the forest.
- 🚇 [Train Jazz](https://www.trainjazz.com/) inspired the idea of turning patterns in everyday data into sound.

[← Back to the project](../README.md)
## Run locally

From the repository root, start the backend with your Python environment active:

```bash
./.venv/bin/python -m fastapi dev backend/api.py
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173) and select ../backend/fake_data.csv using the picker. Vite proxies /analyze to http://127.0.0.1:8000. Keep both servers running.

### 🌱 Explore with the sample playlist

The repository includes 20 unique fictional songs in [`backend/fake_data.csv`](../backend/fake_data.csv), so no personal music export is needed. Upload it through the file picker to grow 20 plants.

The sample covers Jazz, Soul, Funk, Hip-Hop, Bossa Nova, Samba, Ambient and Electronic, with release years spanning the 1950s–2020s. Jazz grows as ferns, Bossa Nova as bromeliads, Soul as orchids, Funk and Samba as heliconias, Hip-Hop as anthuriums, Ambient as feather grass, and Electronic as passionflowers. Unmapped genres use wildflowers. Durations change plant height, and decades change their colors. Shared artists and albums provide material for future clusters. Size and play-count mappings remain planned; blank values and one zero play count provide examples for their defaults.

## Understand the code

- src/App.jsx stores the analyzed tracks and chooses which screen to render.
- src/components/UploadScreen.jsx stores the selected file, manages loading and errors, and renders the upload form.
- src/api/analyzePlaylist.js sends the CSV using FormData and fetch, then validates the response.
- src/components/Rainforest.jsx displays the tracks and the restart button.
- src/components/ForestCanvas.jsx creates and cleans up the p5 instance.
- src/forestSketch.js coordinates p5 setup, resizing, drawing and pointer events.
- src/forest/constants/colors.js holds the page, plant and decade palettes.
- src/forest/constants/sizes.js holds canvas, plant, lens and text dimensions.
- src/forest/constants/animation.js holds frame rate, reveal speed and opacity settings.
- src/forest/constants/music.js holds genre positions and duration mapping limits.
- src/forest/constants/index.js exports these values from one import location.
- src/forest/trackAppearance.js converts metadata into visual properties and shares genre helpers with the legend.
- Genre-to-species rules live in `MUSIC.species`; the forest, lens and legend all use the same mapping.
- src/forest/layout.js assigns plants to positions, calculating their visual properties once per layout.
- src/forest/interaction.js calculates screen bounds and selects the hovered plant.
- src/forest/atmosphere.js handles nighttime fireflies, configured through `ANIMATION.fireflies`. Depth layers use `ANIMATION.depth`.
- src/forest/motion.js calculates time-based growth and gentle wind; motion settings live in `ANIMATION.growth`, `ANIMATION.wind` and `ANIMATION.bloom`.
- src/forest/plants.js selects species renderers and draws their fading DNA overlay.
- src/forest/renderPlant.js animates each plant's bloom and reveal, applies its lighting and depth opacity, and draws it with growth and wind transforms.
- src/forest/flowerSpecies.js contains the orchid, heliconia, anthurium, feather-grass and passionflower drawings.
- src/forest/geometry.js shares fern and flowering-plant leaf geometry between the drawing and lens labels.
- src/forest/loupe.js draws the magnifying lens and its readable metadata.
- src/index.css preserves the botanical page styling.
- src/styles/tokens.css defines CSS variables for colors, spacing, typography, borders and layers. Change `--forest-padding` here to update both page padding and canvas height.

Canvas settings live in `src/forest/constants/`; DOM styles use CSS custom properties. Basic arithmetic values and individual drawing control points remain inline where they describe the geometry. The mobile breakpoint remains literal because CSS variables cannot be used in media-query conditions.

JavaScript constants are grouped into nested objects by purpose: `COLORS.background.page`, `FOREST.layout.jitter`, `PLANT.fern.leaf.length`, `LOUPE.text.title.size`, `MUSIC.duration.max` and `ANIMATION.reveal.speed`. CSS variables remain flat, using descriptive names such as `--space-large` and `--forest-padding`.

React owns the interface; p5 owns the canvas.
The sketch recomputes layout and screen bounds when the canvas resizes. Each animation frame updates daylight and motion, selects a hover target, renders the plants and fireflies, and draws the selected plant's lens. The upload state remains in UploadScreen so the form stays easy to follow.

## Check the app

Run npm run lint and npm run build. In the browser, try the fictional CSV, an invalid CSV, a stopped backend, and choosing another playlist. Check that only one canvas appears.

For a built version, run `npm run build` in `frontend`, then restart FastAPI. It serves `frontend/dist` at http://127.0.0.1:8000. During development, use the Vite URL for live updates.

