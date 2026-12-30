"""
Clock Notes - FastAPI Backend (Neon PostgreSQL)
A beginner-friendly API that stores timestamped notes in a Neon Postgres database.

Run locally with:
    uvicorn main:app --host 0.0.0.0 --port 8000
"""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import psycopg
from psycopg.rows import dict_row
from pydantic import BaseModel

# Load environment variables from backend/.env (if it exists)
load_dotenv(Path(__file__).resolve().parent / ".env")


def get_database_url() -> str:
    """Read and normalize DATABASE_URL from the environment."""
    raw_url = os.getenv("DATABASE_URL", "").strip()
    if not raw_url:
        raise HTTPException(
            status_code=503,
            detail=(
                "DATABASE_URL is not configured. Copy backend/.env.example to "
                "backend/.env and paste your Neon PostgreSQL connection string."
            ),
        )
    # Neon connection strings sometimes start with postgres://; normalize for psycopg
    if raw_url.startswith("postgres://"):
        raw_url = "postgresql://" + raw_url[len("postgres://") :]
    return raw_url


def get_connection() -> psycopg.Connection:
    """Open a PostgreSQL connection to Neon that returns rows as dictionaries."""
    database_url = get_database_url()
    try:
        return psycopg.connect(database_url, row_factory=dict_row)
    except psycopg.OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Could not connect to Neon database. Check DATABASE_URL in backend/.env. ({exc})",
        )


def init_db() -> None:
    """Create the notes table in Neon if it does not already exist."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS notes (
                    id SERIAL PRIMARY KEY,
                    date TEXT NOT NULL,
                    time TEXT NOT NULL,
                    note TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )


def validate_date(date_str: str) -> str:
    """Validate YYYY-MM-DD format and ensure it is a real calendar date."""
    value = date_str.strip()
    if not value:
        raise HTTPException(status_code=400, detail="Date is required.")
    try:
        parsed = datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Date must be a valid calendar date in YYYY-MM-DD format.",
        )
    return parsed.strftime("%Y-%m-%d")


def validate_time(time_str: str) -> str:
    """Validate HH:MM (or HH:MM:SS) 24-hour time format."""
    value = time_str.strip()
    if not value:
        raise HTTPException(status_code=400, detail="Time is required.")

    for fmt in ("%H:%M", "%H:%M:%S"):
        try:
            parsed = datetime.strptime(value, fmt)
            return parsed.strftime(fmt)
        except ValueError:
            continue

    raise HTTPException(
        status_code=400,
        detail="Time must be a valid 24-hour time in HH:MM format (e.g. 09:30 or 21:15).",
    )


def validate_note(note_str: str) -> str:
    """Ensure the note text is not empty or just whitespace."""
    value = note_str.strip()
    if not value:
        raise HTTPException(status_code=400, detail="Note text cannot be empty.")
    if len(value) > 2000:
        raise HTTPException(
            status_code=400,
            detail="Note text must be 2000 characters or fewer.",
        )
    return value


class NoteCreate(BaseModel):
    """Request body shape for creating a new note."""

    date: str
    time: str
    note: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Automatically create the notes table on startup when DATABASE_URL is configured."""
    if os.getenv("DATABASE_URL", "").strip():
        init_db()
    else:
        print(
            "WARNING: DATABASE_URL is not set. Copy backend/.env.example to "
            "backend/.env and add your Neon PostgreSQL connection string."
        )
    yield


app = FastAPI(title="Clock Notes API", lifespan=lifespan)

# CORS setup so the React frontend (running on a different port/domain) can call this API.
# NOTE: allow_origins=["*"] is fine for this classroom demo.
# In production, replace "*" with your deployed frontend URL (e.g. ["https://your-app.vercel.app"]).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError):
    """Return a clean, beginner-friendly error message for malformed JSON bodies."""
    missing_fields = [
        str(err["loc"][-1])
        for err in exc.errors()
        if err.get("loc") and err.get("type") != "json_invalid"
    ]
    if missing_fields:
        fields_text = ", ".join(dict.fromkeys(missing_fields))
        message = f"Invalid or missing field(s): {fields_text}. Expected JSON with date, time, and note."
    else:
        message = "Invalid request body. Expected JSON with date, time, and note."
    return JSONResponse(status_code=400, content={"detail": message})

@app.get("/")
def home():
    return "Fast API server is running"


@app.get("/health")
def health_check():
    """Simple health check endpoint."""
    return {"status": "ok"}


@app.get("/api/notes")
def list_notes(
    date: Optional[str] = Query(
        default=None,
        description="Optional date filter in YYYY-MM-DD format",
    )
):
    """Return all notes sorted by date and time, or filter to a single date."""
    valid_date = validate_date(date) if date is not None else None

    with get_connection() as conn:
        with conn.cursor() as cur:
            if valid_date is not None:
                cur.execute(
                    """
                    SELECT id, date, time, note, created_at
                    FROM notes
                    WHERE date = %s
                    ORDER BY date ASC, time ASC, id ASC
                    """,
                    (valid_date,),
                )
            else:
                cur.execute(
                    """
                    SELECT id, date, time, note, created_at
                    FROM notes
                    ORDER BY date ASC, time ASC, id ASC
                    """
                )
            return cur.fetchall()


@app.post("/api/notes", status_code=201)
def create_note(payload: NoteCreate):
    """Validate and save a new note in Neon, then return the saved record."""
    valid_date = validate_date(payload.date)
    valid_time = validate_time(payload.time)
    valid_note = validate_note(payload.note)
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO notes (date, time, note, created_at)
                VALUES (%s, %s, %s, %s)
                RETURNING id, date, time, note, created_at
                """,
                (valid_date, valid_time, valid_note, created_at),
            )
            return cur.fetchone()


@app.get("/api/dates")
def list_dates():
    """Return distinct dates that have notes, with counts, newest date first."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT date, COUNT(*) AS count
                FROM notes
                GROUP BY date
                ORDER BY date DESC
                """
            )
            return cur.fetchall()


@app.delete("/api/notes/{note_id}")
def delete_note(note_id: int):
    """Delete a single note by its ID."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM notes WHERE id = %s", (note_id,))
            if cur.rowcount == 0:
                raise HTTPException(
                    status_code=404,
                    detail=f"Note with id {note_id} was not found.",
                )

    return {"deleted": True, "id": note_id}
