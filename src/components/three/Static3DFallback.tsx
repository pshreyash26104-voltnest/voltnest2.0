import React from "react";

interface Static3DFallbackProps {
  title: string;
  tier?: "basic" | "pro" | "package" | "custom";
  mcu?: string;
  notice?: string;
}

export function Static3DFallback({
  title,
  tier = "pro",
  mcu = "ESP32 / ESP8266",
  notice,
}: Static3DFallbackProps) {
  const showExpansion = tier !== "basic";

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#151518] p-5 text-[var(--vn-warm-white)]">
      <div className="vn-grid-bg-dark pointer-events-none absolute inset-0 opacity-60" />
      <svg
        viewBox="0 0 460 280"
        className="relative z-10 w-full max-w-[430px]"
        role="img"
        aria-label={`${title} modular multi-PCB schematic concept`}
      >
        {/* Thin Conceptual Relationship Lines */}
        <path
          d="M155 82 H205 L230 132 M305 82 H255 L230 132"
          stroke="#B5A5FF"
          strokeWidth="1.35"
          strokeDasharray="4 4"
          fill="none"
          className="vn-trace-pulse"
        />
        <path
          d="M155 205 H205 L230 148"
          stroke="#C49B6E"
          strokeWidth="1.35"
          strokeDasharray="4 4"
          fill="none"
        />
        {showExpansion ? (
          <path
            d="M305 205 H255 L230 148"
            stroke="#B5A5FF"
            strokeWidth="1.35"
            strokeDasharray="4 4"
            fill="none"
          />
        ) : null}

        {/* Separate PCB 01: Controller Board */}
        <g>
          <rect
            x="24"
            y="34"
            width="132"
            height="86"
            rx="8"
            fill="#1D1F26"
            stroke="#B5A5FF"
            strokeWidth="1.5"
          />
          <rect x="44" y="54" width="42" height="36" rx="4" fill="#D4D0C8" />
          <text x="90" y="52" fill="#B5A5FF" fontSize="8" fontFamily="monospace">
            PCB-01
          </text>
          <text x="90" y="106" fill="#F5F1E8" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
            {mcu.includes("ESP32") ? "ESP32/8266 CTRL" : "ESP8266 CTRL"}
          </text>
        </g>

        {/* Separate PCB 02: Relay Board */}
        <g>
          <rect
            x="304"
            y="34"
            width="132"
            height="86"
            rx="8"
            fill="#1D1F26"
            stroke="#C49B6E"
            strokeWidth="1.5"
          />
          <rect x="322" y="54" width="26" height="24" rx="3" fill="#F5F1E8" />
          <rect x="356" y="54" width="26" height="24" rx="3" fill="#2A2D36" stroke="#F5F1E8" strokeOpacity="0.4" />
          <text x="392" y="52" fill="#C49B6E" fontSize="8" fontFamily="monospace">
            PCB-02
          </text>
          <text x="370" y="106" fill="#F5F1E8" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
            RELAY BOARD
          </text>
        </g>

        {/* Separate PCB 03: Power-Management Board */}
        <g>
          <rect
            x="24"
            y="162"
            width="132"
            height="84"
            rx="8"
            fill="#1D1F26"
            stroke="#C49B6E"
            strokeWidth="1.5"
          />
          <circle cx="58" cy="196" r="14" fill="none" stroke="#C49B6E" strokeWidth="3" />
          <text x="95" y="180" fill="#C49B6E" fontSize="8" fontFamily="monospace">
            PCB-03
          </text>
          <text x="90" y="232" fill="#F5F1E8" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
            POWER MGMT PCB
          </text>
        </g>

        {/* Separate PCB 04: I/O & Expansion Board (where applicable) */}
        {showExpansion ? (
          <g>
            <rect
              x="304"
              y="162"
              width="132"
              height="84"
              rx="8"
              fill="#1D1F26"
              stroke="#B5A5FF"
              strokeWidth="1.5"
            />
            <rect x="322" y="184" width="44" height="20" rx="3" fill="#B5A5FF" fillOpacity="0.35" stroke="#B5A5FF" />
            <text x="392" y="180" fill="#B5A5FF" fontSize="8" fontFamily="monospace">
              PCB-04
            </text>
            <text x="370" y="232" fill="#F5F1E8" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
              I/O EXPANSION PCB
            </text>
          </g>
        ) : null}

        {/* Separate Connector Module */}
        <g>
          <rect
            x="194"
            y="122"
            width="72"
            height="36"
            rx="6"
            fill="#25252B"
            stroke="#F5F1E8"
            strokeOpacity="0.65"
          />
          <text x="230" y="143" fill="#B5A5FF" fontSize="8" fontFamily="monospace" textAnchor="middle">
            CONNECTORS
          </text>
        </g>
      </svg>

      {notice ? (
        <p className="relative z-10 mt-3 text-center font-spec text-[11px] text-[var(--vn-warm-white)]/65">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
