import csv
from io import TextIOWrapper

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from main import analyze_playlist, read_tracks


app = FastAPI(title="Listening History Explorer")


@app.exception_handler(Exception)
async def server_error(request, error):
    return JSONResponse(status_code=500, content={"detail": "Could not analyze the playlist."})


@app.post("/analyze")
def analyze(file: UploadFile):
    """Upload a UTF-8, semicolon-separated CSV with Genre and Year columns."""
    try:
        with TextIOWrapper(file.file, encoding="utf-8-sig", newline="") as stream:
            rows = read_tracks(stream)
        return analyze_playlist(rows)
    except UnicodeDecodeError as error:
        raise HTTPException(422, "Save the CSV as UTF-8.") from error
    except csv.Error as error:
        raise HTTPException(422, "Invalid CSV format.") from error
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
