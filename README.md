# Clock Notes

A simple, beginner-friendly full-stack teaching project featuring a live digital clock, date/time note scheduling, and a FastAPI + Neon PostgreSQL backend.

## Project Structure

```text
Clock Task Mapper/
├── backend/
│   ├── main.py              # FastAPI app + Neon PostgreSQL setup
│   ├── requirements.txt     # Python dependencies (fastapi, uvicorn[standard], psycopg[binary], python-dotenv)
│   └── .env.example         # Template for DATABASE_URL (Neon connection string)
├── frontend/
│   ├── index.html           # App HTML entry point
│   ├── package.json         # React + Vite dependencies and scripts
│   ├── vite.config.js       # Vite configuration
│   ├── .env.example         # Template for VITE_API_URL
│   └── src/
│       ├── main.jsx         # React mount point
│       ├── api.js           # Backend API helper functions
│       ├── App.jsx          # Main Clock Notes UI component
│       ├── App.css          # Layout, animations, and responsive styling
│       └── index.css        # Base styles and color variables
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check (`{"status": "ok"}`) |
| `GET` | `/api/notes` | Return all notes sorted by date and time |
| `GET` | `/api/notes?date=YYYY-MM-DD` | Return notes for one specific date |
| `POST` | `/api/notes` | Save a new note (`{"date", "time", "note"}`) |
| `GET` | `/api/dates` | Distinct dates with note counts, newest first |
| `DELETE` | `/api/notes/{id}` | Delete a note by ID |

## 1. Set Up Neon PostgreSQL

1. Create a free project at [neon.tech](https://neon.tech/).
2. Open your project dashboard, click **Connect**, and copy the PostgreSQL connection string (it should include `?sslmode=require`).
3. Copy `backend/.env.example` to `backend/.env` and paste your connection string:

```env
DATABASE_URL=postgresql://USER:PASSWORD@YOUR-NEON-HOST.neon.tech/neondb?sslmode=require
```

> Never commit `backend/.env` to Git (it is already listed in `.gitignore`). The `notes` table is created automatically when the backend starts.

## 2. Run the Backend Locally

Open a terminal in the `backend/` folder:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

Install dependencies and start FastAPI:

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

- Backend URL: `http://localhost:8000`
- Health check: `http://localhost:8000/health`
- Interactive API docs (Swagger UI): `http://localhost:8000/docs`

## 3. Run the Frontend Locally

Open a **second** terminal in the `frontend/` folder:

```bash
cd frontend
npm install
npm run dev
```

- Frontend URL: `http://localhost:5173`
- By default, the frontend calls `http://localhost:8000` if `VITE_API_URL` is not set.
- To configure it explicitly, copy `frontend/.env.example` to `frontend/.env`:
  ```env
  VITE_API_URL=http://localhost:8000
  ```

To verify a production build locally:

```bash
npm run build
```

## 4. Deployment Notes (Environment Variables to Change)

Before deploying:

- **Frontend** (e.g. Vercel / Netlify): set this exact environment variable in your hosting settings:
  ```env
  VITE_API_URL=https://your-deployed-backend-url.com
  ```
  > Do **not** include a trailing slash on `VITE_API_URL` (the frontend also strips trailing slashes automatically just in case).

- **Backend** (e.g. Render / Railway / Fly.io):
  - Set `DATABASE_URL` to your Neon PostgreSQL connection string.
  - In `backend/main.py`, replace `allow_origins=["*"]` inside `CORSMiddleware` with your deployed frontend's exact origin (for example, `["https://your-frontend.vercel.app"]`).
  - Start command:
    ```bash
    uvicorn main:app --host 0.0.0.0 --port $PORT
    ```
