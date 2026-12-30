import { useMemo } from "react";

const TICKS = Array.from({ length: 60 }, (_, index) => {
  const angle = (index * 6 * Math.PI) / 180;
  const isHour = index % 5 === 0;
  const outer = 166;
  const inner = isHour ? 151 : 158;
  return {
    index,
    isHour,
    x1: 200 + inner * Math.sin(angle),
    y1: 200 - inner * Math.cos(angle),
    x2: 200 + outer * Math.sin(angle),
    y2: 200 - outer * Math.cos(angle),
  };
});

// Position 12 clock numerals cleanly around the dial.
// Replace numeral 3 with a classic recessed date aperture showing today's day number.
const NUMERALS = Array.from({ length: 12 }, (_, idx) => {
  const value = idx === 0 ? 12 : idx;
  const angle = (idx * 30 * Math.PI) / 180;
  const radius = 128;
  return {
    value,
    x: 200 + radius * Math.sin(angle),
    y: 200 - radius * Math.cos(angle),
  };
}).filter((n) => n.value !== 3);

export default function AnalogClock({ now }) {
  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours() % 12;
  const dayNumber = String(now.getDate()).padStart(2, "0");

  const secondAngle = seconds * 6;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const hourAngle = hours * 30 + minutes * 0.5;

  const ariaTime = useMemo(
    () =>
      now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [now]
  );

  return (
    <div className="analog-clock-shell">
      <svg
        className="analog-clock-svg"
        viewBox="0 0 400 400"
        role="img"
        aria-label={`Analog clock showing ${ariaTime}`}
      >
        <defs>
          {/* Metallic warm sandalwood-brass outer bezel */}
          <linearGradient id="bezelOuter" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#6a4936" />
            <stop offset="22%" stopColor="#3c261b" />
            <stop offset="48%" stopColor="#8a6349" />
            <stop offset="72%" stopColor="#2f1c13" />
            <stop offset="100%" stopColor="#5d3f2e" />
          </linearGradient>

          {/* Subtle inner champagne/brass chamfer ring */}
          <linearGradient id="bezelInner" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5dfb9" />
            <stop offset="30%" stopColor="#c49a6c" />
            <stop offset="65%" stopColor="#f7e7cb" />
            <stop offset="100%" stopColor="#8b6543" />
          </linearGradient>

          {/* Porcelain ivory watch face with soft depth */}
          <radialGradient id="dialFace" cx="46%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#fffdf9" />
            <stop offset="65%" stopColor="#fbf2e4" />
            <stop offset="100%" stopColor="#e8d4b7" />
          </radialGradient>

          {/* Subtle inner shadow around dial perimeter */}
          <radialGradient id="dialVignette" cx="50%" cy="50%" r="50%">
            <stop offset="82%" stopColor="rgba(46, 30, 22, 0)" />
            <stop offset="96%" stopColor="rgba(46, 30, 22, 0.12)" />
            <stop offset="100%" stopColor="rgba(46, 30, 22, 0.24)" />
          </radialGradient>

          {/* Brushed domed glass reflection */}
          <linearGradient id="glassGlare" x1="15%" y1="0%" x2="72%" y2="82%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.56)" />
            <stop offset="36%" stopColor="rgba(255, 255, 255, 0.18)" />
            <stop offset="56%" stopColor="rgba(255, 255, 255, 0)" />
          </linearGradient>

          <clipPath id="dialClip">
            <circle cx="200" cy="200" r="176" />
          </clipPath>

          {/* Soft realistic drop shadows for hands */}
          <filter id="handShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="2"
              dy="4"
              stdDeviation="2.6"
              floodColor="#2b190f"
              floodOpacity="0.26"
            />
          </filter>

          <filter id="secondShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="2"
              dy="5"
              stdDeviation="2.2"
              floodColor="#2b190f"
              floodOpacity="0.22"
            />
          </filter>

          <filter id="innerBevel" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="0"
              dy="1"
              stdDeviation="1.4"
              floodColor="#2b190f"
              floodOpacity="0.3"
            />
          </filter>

          {/* Date window recessed shadow */}
          <linearGradient id="dateWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#efe0ca" />
            <stop offset="28%" stopColor="#fffdf8" />
            <stop offset="100%" stopColor="#fffaf2" />
          </linearGradient>

          {/* Brass center cap */}
          <radialGradient id="capGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f5dfb9" />
            <stop offset="55%" stopColor="#b88d5f" />
            <stop offset="100%" stopColor="#4f3525" />
          </radialGradient>
        </defs>

        {/* Outer metallic case & chamfer */}
        <circle cx="200" cy="200" r="196" fill="url(#bezelOuter)" />
        <circle cx="200" cy="200" r="185" fill="url(#bezelInner)" />
        <circle cx="200" cy="200" r="179" fill="#2b190f" />

        {/* Porcelain Dial */}
        <circle cx="200" cy="200" r="176" fill="url(#dialFace)" />
        <circle cx="200" cy="200" r="176" fill="url(#dialVignette)" />

        {/* Subtle pink hairline chapter accent */}
        <circle
          cx="200"
          cy="200"
          r="169"
          fill="none"
          stroke="#d493be"
          strokeWidth="0.9"
          opacity="0.65"
        />

        {/* Classic railroad minute track */}
        <circle
          cx="200"
          cy="200"
          r="166"
          fill="none"
          stroke="#3b261c"
          strokeWidth="1.2"
          opacity="0.82"
        />
        <circle
          cx="200"
          cy="200"
          r="158"
          fill="none"
          stroke="#3b261c"
          strokeWidth="0.7"
          opacity="0.52"
        />

        {/* 60 Minute & 12 Hour Ticks */}
        {TICKS.map((tick) => (
          <line
            key={tick.index}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.isHour ? "#2e1e16" : "#6c5243"}
            strokeWidth={tick.isHour ? 3.8 : 1.35}
            strokeLinecap="round"
          />
        ))}

        {/* Small polished brass studs at cardinal 12, 6, 9 positions */}
        <circle cx="200" cy="49" r="3" fill="url(#bezelInner)" filter="url(#innerBevel)" />
        <circle cx="200" cy="351" r="3" fill="url(#bezelInner)" filter="url(#innerBevel)" />
        <circle cx="49" cy="200" r="3" fill="url(#bezelInner)" filter="url(#innerBevel)" />

        {/* Classic watchmaker numerals */}
        {NUMERALS.map((num) => (
          <text
            key={num.value}
            x={num.x}
            y={num.y}
            className="real-clock-numeral"
          >
            {num.value}
          </text>
        ))}

        {/* Recessed date aperture at 3 o'clock (like a classic wristwatch) */}
        <g transform="translate(309, 183)">
          <rect
            x="0"
            y="0"
            width="38"
            height="34"
            rx="5"
            fill="url(#bezelInner)"
            filter="url(#innerBevel)"
          />
          <rect
            x="3"
            y="3"
            width="32"
            height="28"
            rx="3.2"
            fill="url(#dateWindowGrad)"
            stroke="#bfa17a"
            strokeWidth="0.9"
          />
          <text
            x="19"
            y="18"
            className="real-clock-date-num"
          >
            {dayNumber}
          </text>
        </g>

        {/* Subtle dial brand inscriptions */}
        <text x="200" y="128" className="real-clock-brand">
          CLOCK NOTES
        </text>
        <text x="200" y="142" className="real-clock-subbrand">
          TIMEKEEPER
        </text>
        <text x="200" y="274" className="real-clock-subbrand">
          LOCAL TIME
        </text>
        <circle cx="200" cy="285" r="2.2" fill="#b9449f" opacity="0.8" />

        {/* Subtle inner guilloché circle */}
        <circle
          cx="200"
          cy="200"
          r="92"
          fill="none"
          stroke="#d2b690"
          strokeWidth="0.8"
          strokeDasharray="2 3"
          opacity="0.7"
        />

        {/* Hour Hand (faceted dauphine style) */}
        <g
          transform={`rotate(${hourAngle} 200 200)`}
          filter="url(#handShadow)"
        >
          {/* Left bright facet */}
          <polygon points="200,104 191,200 200,218" fill="#593c2d" />
          {/* Right dark facet */}
          <polygon points="200,104 209,200 200,218" fill="#23160f" />
          {/* Subtle brass center spine */}
          <line x1="200" y1="108" x2="200" y2="212" stroke="#c89e6d" strokeWidth="0.8" opacity="0.65" />
        </g>

        {/* Minute Hand (longer faceted dauphine style) */}
        <g
          transform={`rotate(${minuteAngle} 200 200)`}
          filter="url(#handShadow)"
        >
          <polygon points="200,56 193,200 200,224" fill="#5c3f2f" />
          <polygon points="200,56 207,200 200,224" fill="#1f130d" />
          <line x1="200" y1="62" x2="200" y2="218" stroke="#c89e6d" strokeWidth="0.8" opacity="0.65" />
        </g>

        {/* Second Hand (rose-pink needle with lollipop counterbalance) */}
        <g
          transform={`rotate(${secondAngle} 200 200)`}
          filter="url(#secondShadow)"
        >
          <line
            x1="200"
            y1="246"
            x2="200"
            y2="46"
            stroke="#b9449f"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="200" cy="236" r="6" fill="#feabef" stroke="#b9449f" strokeWidth="2" />
          <circle cx="200" cy="78" r="3.4" fill="#feabef" stroke="#b9449f" strokeWidth="1.6" />
        </g>

        {/* Center pinion cap */}
        <circle cx="200" cy="200" r="10.5" fill="url(#capGrad)" stroke="#2e1e16" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="4.2" fill="#feabef" stroke="#b9449f" strokeWidth="1.2" />

        {/* Domed sapphire glass reflection */}
        <g clipPath="url(#dialClip)" pointerEvents="none">
          <ellipse
            cx="155"
            cy="112"
            rx="168"
            ry="112"
            fill="url(#glassGlare)"
            transform="rotate(-24 155 112)"
          />
        </g>
      </svg>
    </div>
  );
}
