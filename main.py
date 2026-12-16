import argparse
import csv
from collections import Counter
from math import isfinite
from pathlib import Path


GENRE_EMOJIS = {
    "jazz": "🎷",
    "funk": "🕺",
    "soul": "🩷",
    "hip-hop": "🎤",
}


def load_tracks(path):
    # Open the CLI's local file and pass it to the same CSV reader the API uses.
    with open(path, newline="", encoding="utf-8-sig") as file:
        return read_tracks(file)


def optional_integer(row, column, line_number):
    value = row[column].strip()
    if not value:
        return None
    if not value.isascii() or not value.isdigit():
        raise ValueError(f"Row {line_number}: {column} must be a non-negative integer.")
    return int(value)


def parse_year(value, line_number):
    year = value.strip()
    if not year:
        return None
    if len(year) != 4 or not year.isascii() or not year.isdigit() or year == "0000":
        raise ValueError(f"Row {line_number}: year must be four digits or blank.")
    return int(year)


def duration_seconds(row, column, line_number):
    try:
        duration = float(row[column])
    except ValueError:
        raise ValueError(f"Row {line_number}: duration must be a number.") from None
    if column == "Duration_ms":
        duration /= 1000
    if not isfinite(duration) or duration <= 0:
        raise ValueError(f"Row {line_number}: duration must be finite and positive.")
    return duration


def read_tracks(file):
    # Both the CLI and the API supply an open text stream here.
    reader = csv.DictReader(file, delimiter=";", strict=True)
    if not reader.fieldnames:
        raise ValueError("The CSV is empty.")
    # Accept the sample's headers and Apple Music's Time column.
    headers = set(reader.fieldnames)
    name_column = "Name" if "Name" in headers else "Track"
    duration_column = next(
        (key for key in ("Duration", "Time", "Duration_ms") if key in headers), None
    )
    missing = {"Artist", "Album", "Genre", "Year"} - headers
    if name_column not in headers:
        missing.add("Name")
    if duration_column is None:
        missing.add("Duration")
    if missing:
        raise ValueError(f"Missing CSV columns: {', '.join(sorted(missing))}")

    rows = []
    for line_number, row in enumerate(reader, start=2):
        # DictReader puts extra fields under a None key and fills missing fields with None.
        # A blank cell is different: it arrives as an empty string.
        if None in row or None in row.values():
            raise ValueError(f"Row {line_number}: wrong number of columns.")
        name = row[name_column].strip()
        artist = row["Artist"].strip()
        if not name or not artist:
            raise ValueError(f"Row {line_number}: name and artist cannot be blank.")
        album = row["Album"].strip()
        if not album:
            raise ValueError(f"Row {line_number}: album cannot be blank.")

        duration = duration_seconds(row, duration_column, line_number)
        # Select fields explicitly so unrelated listening history stays out of the response.
        track = {
            "name": name,
            "artist": artist,
            "album": album,
            "genre": row["Genre"].strip() or None,
            "year": parse_year(row["Year"], line_number),
            "duration": duration,
        }
        if "Size" in headers:
            track["size_bytes"] = optional_integer(row, "Size", line_number)
        if "Plays" in headers:
            track["plays"] = optional_integer(row, "Plays", line_number)
        rows.append(track)
    return rows


def count_tracks(rows):
    # Counter starts each new key at zero.
    genres = Counter()
    decades = Counter()
    combinations = Counter()
    for row in rows:
        genre = row["genre"]
        year = row["year"]
        genres[genre or "Unknown"] += 1
        if year is None:
            decades["Unknown"] += 1
            continue

        decade = year // 10 * 10
        decades[f"{decade}s"] += 1
        # Only complete pairs can contribute to the personalized conclusion.
        if genre:
            combinations[decade, genre] += 1
    return genres, decades, combinations


def distribution(counts, total):
    # Turn ordered (label, count) pairs into records for both the CLI and API.
    return [
        {"label": label, "count": count, "percentage": round(count / total * 100, 1)}
        for label, count in counts
    ]


def print_counts(title, items):
    print(f"\n{title}")
    for item in items:
        count = item["count"]
        song_word = "song" if count == 1 else "songs"
        print(f"{item['label']}: {count} {song_word} ({item['percentage']:.1f}%)")


def playlist_conclusion(counts):
    if not counts:
        return "Your favorites are keeping their secrets—add genres and years to discover their vibe! 🎶"

    highest_count = max(counts.values())
    favorites = []
    for (decade, genre), count in sorted(counts.items()):
        if count == highest_count:
            emoji = GENRE_EMOJIS.get(genre.casefold(), "🎵")
            favorites.append(f"{decade % 100:02d}s {genre} {emoji}")
    if len(favorites) == 1:
        return f"You seem to adore {favorites[0]}🎶"
    return f"Your heart has room for a mix: {', '.join(favorites)} are tied for the top spot! 🎶"


def analyze_playlist(rows):
    if not rows:
        raise ValueError("No songs to analyze.")

    total = len(rows)
    genres, decades, combinations = count_tracks(rows)
    # Sort by descending count, then alphabetically for ties.
    ranked_genres = sorted(genres.items(), key=lambda item: (-item[1], item[0]))
    return {
        "total_songs": total,
        "tracks": rows,
        "insights": {
            "genres": distribution(ranked_genres, total),
            "decades": distribution(sorted(decades.items()), total),
            "conclusion": playlist_conclusion(combinations),
        },
    }


def main():
    parser = argparse.ArgumentParser(description="Summarize a playlist by genre and release decade.")
    parser.add_argument(
        "--input",
        type=Path,
        # Resolve the sample relative to this script, wherever the command runs.
        default=Path(__file__).with_name("fake_data.csv"),
        help="Path to a playlist CSV (default: fictional fake_data.csv).",
    )
    args = parser.parse_args()
    try:
        rows = load_tracks(args.input)
    except (OSError, UnicodeError, csv.Error, ValueError) as error:
        parser.exit(1, f"Could not read playlist: {error}\n")

    print(f"Songs: {len(rows)}")
    if not rows:
        print("No songs to analyze.")
        return

    insights = analyze_playlist(rows)["insights"]
    print_counts("Genres", insights["genres"])
    print_counts("Release decades", insights["decades"])
    print(f"\n{insights['conclusion']}")


# Start the CLI only when run directly. The API imports this module too.
if __name__ == "__main__":
    main()
