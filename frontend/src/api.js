// Read backend URL from environment variable (Vite exposes variables prefixed with VITE_).
// Falls back to http://localhost:8000 for local development.
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) {
        errorMessage = data.detail;
      }
    } catch {
      // Response body was not JSON; keep the fallback status message.
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

export async function fetchNotes(date = null) {
  const url = date
    ? `${API_BASE_URL}/api/notes?date=${encodeURIComponent(date)}`
    : `${API_BASE_URL}/api/notes`;

  const response = await fetch(url);
  return handleResponse(response);
}

export async function fetchDates() {
  const response = await fetch(`${API_BASE_URL}/api/dates`);
  return handleResponse(response);
}

export async function createNote({ date, time, note }) {
  const response = await fetch(`${API_BASE_URL}/api/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, time, note }),
  });
  return handleResponse(response);
}

export async function deleteNote(id) {
  const response = await fetch(`${API_BASE_URL}/api/notes/${id}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}
