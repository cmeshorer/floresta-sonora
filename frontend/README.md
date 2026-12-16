# 🌿🎶 Floresta Sonora

*A playlist grows into a Brazilian rainforest, one song at a time.*

The forest unfolds across the pages of a botanical field journal. A long song rises above its neighbors. Two tracks from the same album grow side by side. As the pointer brushes past a flower, its petals open, the song title appears and a note rings out. 🌺

**🌱 Status** — The first p5.js sketch draws a simple plant from geometric shapes. The [playlist API](../backend/README.md) is implemented but not connected to the sketch yet. The sections below describe the planned experience.

## Open the first sketch

From the repository root, start `fastapi dev backend/api.py` with your virtual environment active, then open http://127.0.0.1:8000. FastAPI serves both the frontend and `/analyze`, so no separate frontend server or CORS configuration is needed. Opening the HTML file directly no longer supports uploads.

Choose `backend/fake_data.csv` using the file picker, then select **Grow my rainforest**. A loading indicator appears during analysis; failures display an error and allow another attempt. Successful uploads open a forest with one simple plant per returned track and an expandable song list. **Choose another playlist** returns to the welcome screen.

The sketch needs an internet connection to load p5.js 1.11.13 from a CDN. `app.js` manages the upload and screen transitions using `fetch` and `FormData`. Species, musical positioning and hover interactions are still planned.

`index.html` loads the library and sketch, `style.css` styles the page, and `sketch.js` draws the plant. In the sketch, `setup()` creates the canvas once and `draw()` paints it. `noLoop()` keeps this first illustration still.

## 🎨 Art direction

Fine leaf veins and translucent layers of emerald, ochre and dusty pink give the forest the quiet warmth of a hand-painted botanical illustration on paper. Stems bend slightly and neighboring leaves overlap. Song labels stay hidden until a visitor explores a plant.

## 🌱 How a song becomes a plant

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

The forest groups related genres into neighboring clusters. Jazz might grow between Soul and Bossa Nova, with Funk nearby. The API supplies genre labels. The sketch uses a hand-drawn layout to express the musical relationships between them.

Album groups grow around the center of each genre cluster. When the playlist loads, the sketch varies each plant's position slightly at random. The roots stay put while the leaves sway. 🌬️

## ☀️ From daylight to fireflies 🌙

- 🌤️ **Day** — Warm light filters through the canopy. Flowers stand out against soft greens.
- 🌅 **Dusk** — As the visitor explores, the colors deepen and the first fireflies appear.
- 🌌 **Night** — Indigo shadows surround glowing flowers. Notes become softer and linger longer.

The first version will include a manual day/night switch. A later version could set the opening light from local time and let dusk settle in as visitors explore.

## 🦋 Interaction and sound

- 🌺 Hovering over a plant or tapping it opens the flower and reveals the song, artist and album.
- 🎧 A click or tap enables audio. Each species has its own sound.
- 🎹 A plant plays one note when the pointer enters it. The next note waits until the pointer leaves and returns.
- 🎼 The release decade sets the pitch range and the song duration shapes the length of the note. Moving between plants creates an improvised melody.

## 🧬 Musical DNA

At rest, each plant looks like a botanical illustration. On hover, its flower opens and its leaves, veins or silhouette gradually reveal letters, numbers and symbols drawn from the song's metadata. The plant keeps its recognizable shape and color while revealing the music that created it. A note accompanies the transformation once audio is enabled. 🌿🎵

When the pointer leaves, the typography dissolves back into organic vegetation. The first experiment can reveal a short title or year along a single leaf. Later explorations could use text along curves, point sampling, shape masks or particles to fill more of the silhouette, with interpolation making the transition gentle.

## 🛠️ Implementation plan

The frontend will use plain HTML, CSS and JavaScript with p5.js. The planned files are `index.html` for the canvas and controls, `style.css` for the page and typography, and `sketch.js` for drawing and interaction.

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
