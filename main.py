import argparse
import csv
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


def read_tracks(file):
    # Both the CLI and the API supply an open text stream here.
    reader = csv.DictReader(file, delimiter=";", strict=True)
    if not reader.fieldnames:
        raise ValueError("The CSV is empty.")
    # Set subtraction leaves only the required headers absent from the CSV.
    missing = {"Genre", "Year"} - set(reader.fieldnames)
    if missing:
        raise ValueError(f"Missing CSV columns: {', '.join(sorted(missing))}")

    rows = []
    for line_number, row in enumerate(reader, start=2):
        # DictReader puts extra fields under a None key and fills missing fields with None.
        # A blank cell is different: it arrives as an empty string.
        if None in row or None in row.values():
            raise ValueError(f"Row {line_number}: wrong number of columns.")
        year = (row["Year"] or "").strip()
        if year:
            if not year.isascii() or not year.isdigit() or len(year) != 4 or int(year) == 0:
                raise ValueError(f"Row {line_number}: year must be four digits or blank.")
            row["Year"] = int(year)
        else:
            row["Year"] = None
        rows.append(row)
    return rows


def count_tracks_by_genre(rows):
    counts = {}
    for row in rows:
        genre = (row["Genre"] or "").strip() or "Unknown"
        # Start at zero the first time we encounter a genre.
        counts[genre] = counts.get(genre, 0) + 1
    return counts


def count_tracks_by_decade(rows):
    counts = {}
    for row in rows:
        year = row["Year"]
        # Floor division drops the last digit, so 1974 becomes 197, then 1970.
        decade = f"{year // 10 * 10}s" if year is not None else "Unknown"
        counts[decade] = counts.get(decade, 0) + 1
    return counts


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


def playlist_conclusion(rows):
    counts = {}
    for row in rows:
        genre = (row["Genre"] or "").strip()
        year = row["Year"]
        if not genre or year is None:
            continue
        # A tuple key counts genres and decades that actually occur together.
        combination = (year // 10 * 10, genre)
        counts[combination] = counts.get(combination, 0) + 1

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
    genres = count_tracks_by_genre(rows)
    decades = count_tracks_by_decade(rows)
    # Sort by descending count, then alphabetically for ties.
    ranked_genres = sorted(genres.items(), key=lambda item: (-item[1], item[0]))
    return {
        "total_songs": total,
        "data": {
            "genres": distribution(ranked_genres, total),
            "decades": distribution(sorted(decades.items()), total),
        },
        "conclusion": playlist_conclusion(rows),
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

    result = analyze_playlist(rows)
    print_counts("Genres", result["data"]["genres"])
    print_counts("Release decades", result["data"]["decades"])
    print(f"\n{result['conclusion']}")


# Start the CLI only when run directly. The API imports this module too.
if __name__ == "__main__":
    main()
