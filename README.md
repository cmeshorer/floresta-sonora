# 🌿🎶 Floresta Sonora

Explore the genres and release decades in a playlist of your favorite songs. The Python backend analyzes a CSV and returns a summary alongside individual tracks. The React and p5.js frontend uploads the CSV and draws one plant per song, the beginning of a musical Brazilian rainforest.

## Try the sample

From the repository root, run the analysis with Python 3. The sample uses fictional data and the command-line tool needs no extra packages.

[`backend/fake_data.csv`](backend/fake_data.csv) includes 20 unique songs across eight genres, from Jazz and Bossa Nova to Ambient and Electronic. It stays in the repository so you can explore without exporting a personal playlist.

```bash
python3 backend/main.py
```

To grow the sample forest, follow the [frontend setup](frontend/README.md#run-locally), then select the sample CSV in the upload screen. The current sketch draws 20 plants, with ferns for Jazz, bromeliads for Bossa Nova and default flowers for other genres. Duration controls height and release decade sets leaf and flower colors.

## Explore the project

| Component | Status | Guide |
|---|---|---|
| 🐍 Python and FastAPI | Working CLI and CSV upload endpoint | [Backend setup, CSV format and API examples](backend/README.md) |
| 🌿 React and p5.js | CSV upload and first forest visualization | [Floresta Sonora — Frontend](frontend/README.md) |
