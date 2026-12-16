import csv
from io import TextIOWrapper
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from main import analyze_playlist, read_tracks


app = FastAPI(title="Floresta Sonora")


@app.exception_handler(Exception)
async def server_error(request, error):
    return JSONResponse(status_code=500, content={"detail": "Could not analyze the playlist."})


# This decorator registers analyze() to handle POST requests to /analyze.
@app.post("/analyze")
def analyze(file: UploadFile):
    """Upload a UTF-8, semicolon-separated CSV with Name, Artist, Album, Genre, Year and Duration.

    Track can replace Name. Duration and Time use seconds, Duration_ms uses milliseconds.
    Size and Plays are optional.
    """
    try:
        # file.file holds the uploaded bytes. TextIOWrapper decodes them for the CSV reader.
        with TextIOWrapper(file.file, encoding="utf-8-sig", newline="") as stream:
            rows = read_tracks(stream)
        # The stream is closed here, but read_tracks() already stored the rows in a list.
        return analyze_playlist(rows)
    except UnicodeDecodeError as error:
        raise HTTPException(422, "Save the CSV as UTF-8.") from error
    except csv.Error as error:
        # The CSV parser found a formatting problem, such as an unclosed quote.
        raise HTTPException(422, "Invalid CSV format.") from error
    except ValueError as error:
        # Our validation caught a problem such as "hello" in the Year column.
        raise HTTPException(422, str(error)) from error


# Build with npm run build in frontend, then restart to serve the React app.
# Development uses Vite, so the API can start before a build exists.
frontend_dist = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if frontend_dist.is_dir():
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
