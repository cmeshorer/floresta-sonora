# 🌿🎶 Floresta Sonora — Backend

A small Python project that analyzes your favorite songs. Provide a playlist to explore which genres and release decades are most represented.

## 🔄 Current status

The Python script prints the number and percentage of songs in each genre and release decade. Genres are sorted by song count and decades chronologically. Missing genres or years appear as `Unknown` and are included in the percentage totals.

## ▶️ Run

Run all commands in this guide from the repository root, one level above `backend/`.

With Python 3, run the fictional sample from the project folder:

```bash
python3 backend/main.py
```

To analyze your own playlist CSV locally:

```bash
python3 backend/main.py --input /path/to/your/playlist.csv
```

No additional packages are needed.

## 💾 Data

[`fake_data.csv`](fake_data.csv) contains 20 unique fictional songs across eight genres, with release years from the 1950s to the 2020s. Shared artists and albums support clustering experiments. A few blank genre, year, size and play-count values, plus one zero play count, provide examples for the rainforest's planned visual defaults. Durations use seconds. The sample uses `Name` and `Duration` headers and has no listening timestamps or repeated songs.

Use a UTF-8 CSV with **semicolons (`;`) as separators** and **one row per song**. Both the CLI and API require all six columns shown below.

```csv
Name;Artist;Album;Genre;Year;Duration
Clouds over Platform Nine;Juniper Transit Trio;Windows in Motion;Jazz;1974;274
Paper Lantern Morning;Mira Willow;Letters from the Rooftop;Soul;1968;321
Terrace after Rain;Saffron River Trio;Glasshouse Sketches;Jazz;1996;384
```

- `Name`, `Artist` and `Album` must contain the song title, artist name and album title.
- `Genre` accepts any label. Surrounding whitespace is trimmed.
- `Year` is the four-digit release year.
- `Duration` is a positive number of seconds. Use a decimal point for fractional seconds.

The reader also accepts `Track` for `Name`, Apple Music's `Time` in seconds, and `Duration_ms` in milliseconds. It converts milliseconds to seconds. Blank `Genre` or `Year` cells appear as `null` in tracks and `Unknown` in summaries.

**`Size` and `Plays` are optional but recommended for a richer visualization.** In the planned rainforest, file size could determine leaf width and play count could determine how many flowers bloom.

| CSV column | JSON field | Expected value |
|---|---|---|
| `Size` | `size_bytes` | File size in bytes, as a non-negative integer |
| `Plays` | `plays` | Non-negative integer |

An absent optional column leaves its field out of the response. A blank cell becomes `null`. Zero remains `0`.

Each row counts once regardless of play count. Remove duplicate entries if you want each song counted only once. If a value contains a semicolon, wrap it in double quotes. Commas within values do not need quoting.

Apple Music exports need to be converted to this CSV structure first; the script does not read Apple's text or XML exports directly. Use the release year, not the date added or last played. A reissue's year may differ from the original release year.

Keep private playlist data outside the active project and out of public commits.

## Playlist API

With your virtual environment active, install the API dependencies and start the local server.

```bash
python -m pip install -r backend/requirements.txt
fastapi dev backend/api.py
```

Open [the interactive docs](http://127.0.0.1:8000/docs) to try `POST /analyze`. Upload a CSV as the multipart form field `file`, or run this in another terminal from the project folder.

```bash
curl -F "file=@backend/fake_data.csv" http://127.0.0.1:8000/analyze
```

The API returns `200` with the playlist summary. Missing, empty or invalid CSVs return `422` with error details. Unexpected processing failures return `500`.

The API returns one entry per CSV row in `tracks`, in the original order. The summary and conclusion are grouped under `insights`.

Example response for the three songs above (the full sample returns 20 tracks)

```json
{
  "total_songs": 3,
  "tracks": [
    {"name": "Clouds over Platform Nine", "artist": "Juniper Transit Trio", "album": "Windows in Motion", "genre": "Jazz", "year": 1974, "duration": 274.0},
    {"name": "Paper Lantern Morning", "artist": "Mira Willow", "album": "Letters from the Rooftop", "genre": "Soul", "year": 1968, "duration": 321.0},
    {"name": "Terrace after Rain", "artist": "Saffron River Trio", "album": "Glasshouse Sketches", "genre": "Jazz", "year": 1996, "duration": 384.0}
  ],
  "insights": {
    "genres": [
      {"label": "Jazz", "count": 2, "percentage": 66.7},
      {"label": "Soul", "count": 1, "percentage": 33.3}
    ],
    "decades": [
      {"label": "1960s", "count": 1, "percentage": 33.3},
      {"label": "1970s", "count": 1, "percentage": 33.3},
      {"label": "1990s", "count": 1, "percentage": 33.3}
    ],
    "conclusion": "Your heart has room for a mix: 60s Soul 🩷, 70s Jazz 🎷, 90s Jazz 🎷 are tied for the top spot! 🎶"
  }
}
```
