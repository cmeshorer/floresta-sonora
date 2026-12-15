# 🎶 Listening History Explorer

A small Python project analyzing the user's favorite songs by genre and release decade.

## ☑️ Project goal

Answer: **Which genres and decades make up your favorite songs?**

Provide a playlist of your favorite songs to explore the genres and release decades represented in it.

## 🔄 Current status

The script prints the number and percentage of songs in each genre and release decade. Genres are sorted by song count; decades are sorted chronologically. Missing genres or years appear as `Unknown` and are included in the percentage totals.

## ▶️ Run

With Python 3, run the fictional sample from the project folder:

```bash
python3 main.py
```

To analyze your own playlist CSV locally:

```bash
python3 main.py --input /path/to/your/playlist.csv
```

No additional packages are needed.

## 💾 Data

Use a UTF-8 CSV with **semicolons (`;`) as separators** and **one row per song**. Only the `Genre` and `Year` columns are required:

```csv
Genre;Year
Jazz;1974
```

- `Genre`: any genre label; leave blank if unknown. Labels are counted as written after trimming surrounding spaces.
- `Year`: release year as four digits, such as `1974`; leave blank if unknown. For example, `1974` belongs to the `1970s`.

Both column headers must be present, but individual values can be blank and will appear as `Unknown`. Other columns, such as `Track`, `Artist`, `Album`, or `Duration_ms`, are optional and ignored by the analysis.

Each row counts once, so remove duplicate entries if you want each song counted only once. If a value contains a semicolon, wrap it in double quotes. Commas within values do not need quoting.

Apple Music exports need to be converted to this CSV structure first; the script does not read Apple's text or XML exports directly. Use the release year, not the date added or last played. A reissue's year may differ from the original release year.

`fake_data.csv` contains entirely fictional playlist examples and is the default input.

Keep private playlist data outside the active project and out of public commits. No play counts or listening timestamps are needed for this question.

## Playlist API

With your virtual environment active, install the API dependencies and start the local server.

```bash
python -m pip install -r requirements.txt
fastapi dev api.py
```

Open [the interactive docs](http://127.0.0.1:8000/docs) to try `POST /analyze`. Upload a CSV as the multipart form field `file`, or run this in another terminal from the project folder.

```bash
curl -F "file=@fake_data.csv" http://127.0.0.1:8000/analyze
```

The API returns `200` with the playlist summary. Missing, empty or invalid CSVs return `422` with error details. Unexpected processing failures return `500`.

Example response for five songs

```json
{
  "total_songs": 5,
  "data": {
    "genres": [
      {"label": "Jazz", "count": 3, "percentage": 60.0},
      {"label": "Soul", "count": 2, "percentage": 40.0}
    ],
    "decades": [
      {"label": "1970s", "count": 4, "percentage": 80.0},
      {"label": "1990s", "count": 1, "percentage": 20.0}
    ]
  },
  "conclusion": "You seem to adore 70s Jazz 🎷🎶"
}
```
