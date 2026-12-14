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

Use a UTF-8 CSV with **one row per song**. Only the `genre` and `year` columns are required:

```csv
genre,year
Jazz,1974
```

- `genre`: any genre label; leave blank if unknown. Labels are counted as written after trimming surrounding spaces.
- `year`: release year as four digits, such as `1974`; leave blank if unknown. For example, `1974` belongs to the `1970s`.

Both column headers must be present, but individual values can be blank and will appear as `Unknown`. Other columns, such as `track`, `artist`, `album`, or `duration_ms`, are optional and ignored by the analysis.

Each row counts once, so remove duplicate entries if you want each song counted only once. If a value contains a comma, wrap it in double quotes.

Apple Music exports need to be converted to this CSV structure first; the script does not read Apple's text or XML exports directly. Use the release year, not the date added or last played. A reissue's year may differ from the original release year.

`fake_data.csv` contains entirely fictional playlist examples and is the default input.

Keep private playlist data outside the active project and out of public commits. No play counts or listening timestamps are needed for this question.
