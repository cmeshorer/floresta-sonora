import csv
from datetime import datetime


def count_plays_by_track(rows):
    counts = {}

    for row in rows:
        track = row["track"]
        counts[track] = counts.get(track, 0) + 1

    return counts


def count_plays_by_day(rows):
    counts = {}

    for row in rows:
        played_at = datetime.strptime(row["played_at"], "%Y-%m-%d %H:%M:%S")
        day = played_at.date()
        counts[day] = counts.get(day, 0) + 1

    return counts


def count_plays_by_genre(rows):
    counts = {}

    for row in rows:
        genre = row["genre"]
        counts[genre] = counts.get(genre, 0) + 1

    return counts


def format_duration(duration_ms):
    total_seconds = duration_ms // 1000
    minutes = total_seconds // 60
    seconds = total_seconds % 60
    return f"{minutes}:{seconds:02}"


with open("listening_history.csv", newline="", encoding="utf-8") as file:
    reader = csv.DictReader(file)
    rows = list(reader)

for row in rows:
    row["duration_ms"] = int(row["duration_ms"])

print("Listening history 🎧🎶")
for row in rows:
    print(row["track"], "by", row["artist"])

print("----------------")
print("Insights 💾✨")

plays_by_day = count_plays_by_day(rows)
print("1. Plays by day:")
for day, count in sorted(plays_by_day.items()):
    formatted_day = day.strftime("%d/%m/%y")
    play_word = "play" if count == 1 else "plays"
    print(f"{formatted_day}: {count} {play_word}")

track_counts = count_plays_by_track(rows)
most_played_track = max(track_counts, key=track_counts.get)
print(f"2. Most played: {most_played_track} (x{track_counts[most_played_track]})")

longest_song = max(rows, key=lambda row: row["duration_ms"])
print(f"3. Longest song: {longest_song['track']} ({format_duration(longest_song['duration_ms'])})")

shortest_song = min(rows, key=lambda row: row["duration_ms"])
print(f"4. Shortest song: {shortest_song['track']} ({format_duration(shortest_song['duration_ms'])})")

genre_counts = count_plays_by_genre(rows)
most_played_genre = max(genre_counts, key=genre_counts.get)
print(f"5. Most played genre: {most_played_genre} (x{genre_counts[most_played_genre]})")
