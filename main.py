import csv

with open("listening_history.csv", newline="", encoding="utf-8") as file:
    reader = csv.DictReader(file)

    for row in reader:
        # print(row)
        print(row["track"], "by", row["artist"])