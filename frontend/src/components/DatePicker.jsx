import { useEffect, useMemo, useRef, useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toIsoDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseIsoDate(isoString) {
  if (!isoString) return null;
  const parts = isoString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatReadableDate(isoString) {
  const parsed = parseIsoDate(isoString);
  if (!parsed) return "";
  return parsed.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startWeekday);

  return Array.from({ length: 42 }, (_, idx) => {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + idx
    );
    return {
      date: cellDate,
      iso: toIsoDate(cellDate),
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month,
    };
  });
}

export default function DatePicker({ id, value, onChange }) {
  const containerRef = useRef(null);
  const todayIso = toIsoDate(new Date());
  const selectedDate = parseIsoDate(value);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() =>
    (selectedDate || new Date()).getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    (selectedDate || new Date()).getMonth()
  );

  // Sync displayed month when opening the picker
  useEffect(() => {
    if (!open) return;
    const base = parseIsoDate(value) || new Date();
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
  }, [open, value]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      }),
    [viewYear, viewMonth]
  );

  const calendarDays = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function selectDate(iso) {
    onChange(iso);
    setOpen(false);
  }

  return (
    <div className="custom-picker" ref={containerRef}>
      <button
        id={id}
        type="button"
        className={`picker-trigger ${open ? "is-open" : ""} ${
          value ? "has-value" : ""
        }`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="picker-trigger-left">
          <span className="picker-icon-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none">
              <rect
                x="3.5"
                y="5"
                width="17"
                height="15.5"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="M3.5 9.5h17M8 3.5v3M16 3.5v3"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle cx="8.5" cy="14" r="1.2" fill="currentColor" />
              <circle cx="12" cy="14" r="1.2" fill="currentColor" />
              <circle cx="15.5" cy="14" r="1.2" fill="currentColor" />
            </svg>
          </span>
          <span className="picker-trigger-text">
            {value ? formatReadableDate(value) : "Select a date"}
          </span>
        </span>
        <svg
          className={`picker-chevron ${open ? "rotated" : ""}`}
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6.5 9.5l5.5 5 5.5-5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          className="picker-popover calendar-popover"
          role="dialog"
          aria-label="Choose a date"
        >
          <div className="calendar-header">
            <button
              type="button"
              className="calendar-nav-btn"
              onClick={goPrevMonth}
              aria-label="Previous month"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                <path
                  d="M14.5 6.5L9 12l5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <span className="calendar-month-title">{monthLabel}</span>

            <button
              type="button"
              className="calendar-nav-btn"
              onClick={goNextMonth}
              aria-label="Next month"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                <path
                  d="M9.5 6.5L15 12l-5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day} className="calendar-weekday">
                {day}
              </span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((cell) => {
              const isSelected = value === cell.iso;
              const isToday = todayIso === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  className={[
                    "calendar-day",
                    cell.isCurrentMonth ? "" : "is-outside",
                    isToday ? "is-today" : "",
                    isSelected ? "is-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => selectDate(cell.iso)}
                  aria-label={cell.date.toDateString()}
                  aria-pressed={isSelected}
                >
                  {cell.dayNumber}
                </button>
              );
            })}
          </div>

          <div className="picker-footer">
            <button
              type="button"
              className="picker-footer-btn subtle"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="picker-footer-btn primary"
              onClick={() => selectDate(todayIso)}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
