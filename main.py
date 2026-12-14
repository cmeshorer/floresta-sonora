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
    with open(path, newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        required = {"track", "artist", "genre", "year"}
        missing = required - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing CSV columns: {', '.join(sorted(missing))}")
        rows = list(reader)

    for line_number, row in enumerate(rows, start=2):
        year = (row["year"] or "").strip()
        if year:
            if not year.isascii() or not year.isdigit() or len(year) != 4 or int(year) == 0:
                raise ValueError(f"Row {line_number}: year must be four digits or blank.")
            row["year"] = int(year)
        else:
            row["year"] = None
    return rows


def count_tracks_by_genre(rows):
    counts = {}
    for row in rows:
        genre = (row["genre"] or "").strip() or "Unknown"
        counts[genre] = counts.get(genre, 0) + 1
    return counts


def count_tracks_by_decade(rows):
    counts = {}
    for row in rows:
        year = row["year"]
        decade = f"{year // 10 * 10}s" if year is not None else "Unknown"
        counts[decade] = counts.get(decade, 0) + 1
    return counts


def print_counts(title, counts, total):
    print(f"\n{title}")
    for label, count in counts:
        song_word = "song" if count == 1 else "songs"
        print(f"{label}: {count} {song_word} ({count / total:.1%})")


def playlist_conclusion(rows):
    counts = {}
    for row in rows:
        genre = (row["genre"] or "").strip()
        year = row["year"]
        if not genre or year is None:
            continue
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


def main():
    parser = argparse.ArgumentParser(description="Summarize a playlist by genre and release decade.")
    parser.add_argument(
        "--input",
        type=Path,
        default=Path(__file__).with_name("fake_data.csv"),
        help="Path to a playlist CSV (default: fictional fake_data.csv).",
    )
    args = parser.parse_args()
    try:
        rows = load_tracks(args.input)
    except (OSError, UnicodeError, csv.Error, ValueError) as error:
        parser.exit(1, f"Could not read playlist: {error}\n")

    print("Playlist insights 🎧🎶")
    print(f"Songs: {len(rows)}")
    if not rows:
        print("No songs to analyze.")
        return

    genres = count_tracks_by_genre(rows)
    decades = count_tracks_by_decade(rows)
    print_counts("Genres", sorted(genres.items(), key=lambda item: (-item[1], item[0])), len(rows))
    print_counts("Release decades", sorted(decades.items()), len(rows))
    print(f"\n{playlist_conclusion(rows)}")


if __name__ == "__main__":
    main()
