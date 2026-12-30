import { useEffect, useMemo, useState } from "react";
import { createNote, deleteNote, fetchDates, fetchNotes } from "./api.js";
import AnalogClock from "./components/AnalogClock.jsx";
import DatePicker from "./components/DatePicker.jsx";
import TimePicker from "./components/TimePicker.jsx";
import "./App.css";

function formatTodayLabel(dateObj) {
  return dateObj.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDisplayDate(isoDate) {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const localDate = new Date(year, month - 1, day);
  return localDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function App() {
  const [now, setNow] = useState(() => new Date());

  // Form state
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [noteText, setNoteText] = useState("");

  // Data state
  const [dates, setDates] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all"); // "all" or "YYYY-MM-DD"

  // UI feedback state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null); // { type: "success" | "error", text: string }

  const showNoteBox = Boolean(selectedDate && selectedTime);

  const totalNotesCount = useMemo(
    () => dates.reduce((sum, item) => sum + item.count, 0),
    [dates]
  );

  // Update the live clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-dismiss success banners after 4 seconds
  useEffect(() => {
    if (!statusMessage || statusMessage.type !== "success") return;
    const timer = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  async function loadSidebarAndNotes(filter = activeFilter) {
    setLoading(true);
    try {
      const targetDate = filter === "all" ? null : filter;
      const [datesData, notesData] = await Promise.all([
        fetchDates(),
        fetchNotes(targetDate),
      ]);
      setDates(datesData);
      setNotes(notesData);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err.message ||
          "Could not load notes. Make sure the FastAPI backend is running.",
      });
    } finally {
      setLoading(false);
    }
  }

  // Initial load & reload whenever the selected sidebar date filter changes
  useEffect(() => {
    loadSidebarAndNotes(activeFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter]);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage(null);

    if (!selectedDate || !selectedTime) {
      setStatusMessage({
        type: "error",
        text: "Please pick both a date and a time before saving.",
      });
      return;
    }

    if (!noteText.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please write a note before clicking Submit.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createNote({
        date: selectedDate,
        time: selectedTime,
        note: noteText,
      });
      setNoteText("");
      setStatusMessage({
        type: "success",
        text: `Note saved for ${saved.date} at ${saved.time}.`,
      });

      // If filtering a different date than the newly saved note, switch to the
      // saved note's date so the user immediately sees what they just created.
      if (activeFilter !== "all" && activeFilter !== saved.date) {
        setActiveFilter(saved.date);
      } else {
        await loadSidebarAndNotes(activeFilter);
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not save your note. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(noteId) {
    setStatusMessage(null);
    setDeletingId(noteId);
    try {
      await deleteNote(noteId);
      setStatusMessage({
        type: "success",
        text: "Note deleted.",
      });

      const updatedDates = await fetchDates();
      setDates(updatedDates);

      // If the user deleted the last note on a filtered date, go back to "All notes".
      if (
        activeFilter !== "all" &&
        !updatedDates.some((entry) => entry.date === activeFilter)
      ) {
        setActiveFilter("all");
      } else {
        const updatedNotes = await fetchNotes(
          activeFilter === "all" ? null : activeFilter
        );
        setNotes(updatedNotes);
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not delete the note.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar" aria-label="Filter notes by date">
        <div className="sidebar-brand">
          <h1 className="brand-title">Clock Notes</h1>
          <p className="brand-subtitle">Saved Dates</p>
        </div>

        <nav className="date-nav">
          <button
            type="button"
            className={`date-item ${activeFilter === "all" ? "active" : ""}`}
            onClick={() => setActiveFilter("all")}
          >
            <span className="date-item-label">All notes</span>
            <span className="count-badge">{totalNotesCount}</span>
          </button>

          {dates.length === 0 ? (
            <p className="sidebar-empty">No notes yet</p>
          ) : (
            dates.map((entry) => (
              <button
                key={entry.date}
                type="button"
                className={`date-item ${
                  activeFilter === entry.date ? "active" : ""
                }`}
                onClick={() => setActiveFilter(entry.date)}
                title={entry.date}
              >
                <span className="date-item-label">
                  {formatDisplayDate(entry.date)}
                </span>
                <span className="count-badge">{entry.count}</span>
              </button>
            ))
          )}
        </nav>
      </aside>

      <main className="main-content">
        <section className="clock-section" aria-label="Live analog clock">
          <AnalogClock now={now} />
          <p className="live-date">{formatTodayLabel(now)}</p>
        </section>

        <section className="composer-card" aria-label="Add a note">
          <h2 className="composer-heading">Schedule a Note</h2>

          <form onSubmit={handleSubmit}>
            <div className="pickers-row">
              <div className="field-group">
                <label htmlFor="note-date" className="field-label">
                  Date
                </label>
                <DatePicker
                  id="note-date"
                  value={selectedDate}
                  onChange={setSelectedDate}
                />
              </div>

              <div className="field-group">
                <label htmlFor="note-time" className="field-label">
                  Time
                </label>
                <TimePicker
                  id="note-time"
                  value={selectedTime}
                  onChange={setSelectedTime}
                />
              </div>
            </div>

            {!showNoteBox ? (
              <p className="picker-hint">
                Pick both a date and a time above to unlock the note box.
              </p>
            ) : (
              <div className="note-reveal">
                <div className="field-group">
                  <label htmlFor="note-text" className="field-label">
                    Your Note
                  </label>
                  <textarea
                    id="note-text"
                    className="note-textarea"
                    placeholder="Write what you want to remember for this date and time..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                </div>

                <div className="composer-actions">
                  <span className="selected-slot-pill">
                    Saving for {formatDisplayDate(selectedDate)} at{" "}
                    {selectedTime}
                  </span>
                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={submitting}
                  >
                    {submitting ? "Saving..." : "Submit"}
                  </button>
                </div>
              </div>
            )}
          </form>
        </section>

        {statusMessage && (
          <div
            className={`status-banner ${statusMessage.type}`}
            role={statusMessage.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              className="banner-close"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <section className="notes-section" aria-label="Saved notes">
          <div className="notes-header">
            <h2 className="notes-heading">
              {activeFilter === "all"
                ? "All Notes"
                : `Notes for ${formatDisplayDate(activeFilter)}`}
            </h2>
            {!loading && (
              <span className="notes-meta">
                {notes.length} {notes.length === 1 ? "note" : "notes"}
              </span>
            )}
          </div>

          {loading ? (
            <div className="state-card">
              <strong>Loading notes...</strong>
              Fetching your saved notes from the backend.
            </div>
          ) : notes.length === 0 ? (
            <div className="state-card">
              <strong>No notes found</strong>
              {activeFilter === "all"
                ? "Pick a date and time above to save your first note."
                : "There are no notes saved for this date yet."}
            </div>
          ) : (
            <div className="notes-list">
              {notes.map((item) => (
                <article key={item.id} className="note-card">
                  <div className="note-card-top">
                    <div className="note-datetime">
                      <span className="note-chip">{item.date}</span>
                      <span className="note-chip">{item.time}</span>
                    </div>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete note from ${item.date} at ${item.time}`}
                    >
                      {deletingId === item.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                  <p className="note-text">{item.note}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
