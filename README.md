# 🎶 Listening History Explorer

A Python project for exploring music library listening data through analysis and visualization.

## ☑️ Project goal

Ask a question about music, analyze a dataset that can help answer it, and present a finding with a visualization.

## 🔄 Current status

The script currently reads `fake_data.csv` and summarizes plays by day and track. It also reports the longest and shortest songs and the most played genre.

## ▶️ Run

From the project folder, run:

```bash
python3 main.py
```

## 💾 Data

### Input CSV format

Use a UTF-8 CSV with one row per play and the following header:

```csv
played_at,track,artist,album,duration_ms,genre
```

- `played_at`: play timestamp in `YYYY-MM-DD HH:MM:SS` format.
- `track`, `artist`: track title and artist name.
- `album`: album name (it can be blank).
- `genre`: any genre label, such as `Jazz`, `Funk`, `Hip-Hop`, or `Soul`.
- `duration_ms`: track duration as an integer number of milliseconds (for example, `390000` for 6:30).

Repeated plays are separate rows; the script counts these rows rather than reading a `play_count` value.

Example row (fictional play timestamp):

```csv
2026-11-10 21:27:00,Clouds over Platform Nine,Juniper Transit Trio,Windows in Motion,274000,Jazz
```

If a text value contains a comma, wrap that value in double quotes, as required by CSV format.

### Use your own library

Users will be able to supply their own CSV using the format above. Choosing a file with `--input` is planned but not implemented yet:

```bash
python3 main.py --input data/local/my_library.csv
```

For now, `python3 main.py` always reads `fake_data.csv` from the current working directory.

Keep personal listening data out of public commits. The example row above uses fictional listening values.
