import { useEffect, useRef, useState } from "react";

const HOURS_12 = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);
const MINUTES_LIST = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

function parse24HourTime(value) {
  if (!value || !value.includes(":")) return null;
  const [hStr, mStr] = value.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return {
    hour: String(hour12).padStart(2, "0"),
    minute: String(m).padStart(2, "0"),
    period,
  };
}

function to24HourTime(hour12Str, minuteStr, period) {
  let h = Number(hour12Str) % 12;
  if (period === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${minuteStr}`;
}

function formatReadableTime(value) {
  const parsed = parse24HourTime(value);
  if (!parsed) return "";
  return `${parsed.hour}:${parsed.minute} ${parsed.period}`;
}

export default function TimePicker({ id, value, onChange }) {
  const containerRef = useRef(null);
  const hourColRef = useRef(null);
  const minColRef = useRef(null);

  const [open, setOpen] = useState(false);

  const currentParts =
    parse24HourTime(value) || parse24HourTime(getCurrentTime24());

  function getCurrentTime24() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;
  }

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

  // Smoothly scroll selected options into view when opened
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      hourColRef.current
        ?.querySelector(".is-selected")
        ?.scrollIntoView({ block: "center" });
      minColRef.current
        ?.querySelector(".is-selected")
        ?.scrollIntoView({ block: "center" });
    });
  }, [open]);

  function updatePart(nextHour, nextMinute, nextPeriod) {
    onChange(to24HourTime(nextHour, nextMinute, nextPeriod));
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
              <circle
                cx="12"
                cy="12"
                r="8.5"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="M12 7.5v4.8l3.2 2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="picker-trigger-text">
            {value ? formatReadableTime(value) : "Select a time"}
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
          className="picker-popover time-popover"
          role="dialog"
          aria-label="Choose a time"
        >
          <div className="time-columns-header">
            <span>Hour</span>
            <span>Min</span>
            <span>Period</span>
          </div>

          <div className="time-columns">
            <div className="time-column" ref={hourColRef}>
              {HOURS_12.map((h) => {
                const selected = value && currentParts.hour === h;
                return (
                  <button
                    key={h}
                    type="button"
                    className={`time-option ${selected ? "is-selected" : ""}`}
                    onClick={() =>
                      updatePart(h, currentParts.minute, currentParts.period)
                    }
                  >
                    {h}
                  </button>
                );
              })}
            </div>

            <div className="time-column" ref={minColRef}>
              {MINUTES_LIST.map((m) => {
                const selected = value && currentParts.minute === m;
                return (
                  <button
                    key={m}
                    type="button"
                    className={`time-option ${selected ? "is-selected" : ""}`}
                    onClick={() =>
                      updatePart(currentParts.hour, m, currentParts.period)
                    }
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            <div className="time-column period-column">
              {["AM", "PM"].map((period) => {
                const selected = value && currentParts.period === period;
                return (
                  <button
                    key={period}
                    type="button"
                    className={`time-option period-option ${
                      selected ? "is-selected" : ""
                    }`}
                    onClick={() =>
                      updatePart(
                        currentParts.hour,
                        currentParts.minute,
                        period
                      )
                    }
                  >
                    {period}
                  </button>
                );
              })}
            </div>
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
              onClick={() => {
                onChange(getCurrentTime24());
                setOpen(false);
              }}
            >
              Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
