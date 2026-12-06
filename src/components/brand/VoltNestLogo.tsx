import React from "react";

interface VoltNestLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

export function VoltNestLogo({
  variant = "dark",
  showTagline = false,
  size = "md",
}: VoltNestLogoProps) {
  const strokeMain = variant === "light" ? "#F5F1E8" : "#242424";
  const textClass =
    variant === "light" ? "text-[var(--vn-warm-white)]" : "text-[var(--vn-charcoal)]";
  const subTextClass =
    variant === "light" ? "text-[var(--vn-warm-white)]/65" : "text-[var(--vn-muted)]";

  const iconSize = size === "sm" ? 28 : size === "lg" ? 44 : 34;
  const wordSize =
    size === "sm"
      ? "text-base tracking-[0.22em]"
      : size === "lg"
      ? "text-2xl tracking-[0.26em]"
      : "text-lg tracking-[0.24em]";

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer architectural chamfered nest enclosure */}
        <path
          d="M14 5H34L43 14V34L34 43H14L5 34V14L14 5Z"
          stroke={strokeMain}
          strokeWidth="1.75"
        />
        {/* Inner PCB trace resonance paths */}
        <path
          d="M13 18H20L24 14L28 18H35"
          stroke="#B5A5FF"
          strokeWidth="1.75"
          strokeLinecap="square"
        />
        <path
          d="M13 30H20L24 34L28 30H35"
          stroke={strokeMain}
          strokeWidth="1.5"
          strokeOpacity="0.65"
          strokeLinecap="square"
        />
        <path
          d="M18 13V21M30 27V35"
          stroke="#C49B6E"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        {/* Central smart core */}
        <rect
          x="20.5"
          y="20.5"
          width="7"
          height="7"
          transform="rotate(45 24 24)"
          fill="#B5A5FF"
          stroke={strokeMain}
          strokeWidth="1.2"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span className={`font-sans font-semibold uppercase ${wordSize} ${textClass}`}>
          VOLT<span className="text-[var(--vn-lavender-deep)] dark:text-[var(--vn-lavender)]">NEST</span>
        </span>
        {showTagline ? (
          <span
            className={`mt-1 font-spec text-[9px] uppercase tracking-[0.28em] ${subTextClass}`}
          >
            Beyond Ordinary Living.
          </span>
        ) : null}
      </span>
    </span>
  );
}
