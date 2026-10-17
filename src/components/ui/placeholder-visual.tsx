import type { PortfolioVisual } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PlaceholderVisualProps {
  visual: PortfolioVisual;
  className?: string;
  label?: string;
}

const tonePalette: Record<
  PortfolioVisual["tone"],
  { bg: string; soft: string; strong: string; line: string }
> = {
  navy: {
    bg: "#E8EDF9",
    soft: "#C7D3F0",
    strong: "#1E3A8A",
    line: "#94A8D8",
  },
  blue: {
    bg: "#E7F0FE",
    soft: "#BFDBFE",
    strong: "#2563EB",
    line: "#93B4F4",
  },
  slate: {
    bg: "#EEF2F7",
    soft: "#CBD5E1",
    strong: "#334155",
    line: "#94A3B8",
  },
  teal: {
    bg: "#E5F4F2",
    soft: "#B8E0DB",
    strong: "#0F766E",
    line: "#6FBDB5",
  },
};

function PatternContent({ palette, pattern }: { palette: typeof tonePalette.navy; pattern: PortfolioVisual["pattern"] }) {
  switch (pattern) {
    case 1:
      return (
        <g>
          <circle cx="120" cy="96" r="44" fill={palette.soft} />
          <circle cx="222" cy="150" r="26" fill={palette.strong} opacity="0.9" />
          <circle cx="286" cy="88" r="18" fill={palette.soft} />
          <path d="M120 96 L222 150 L286 88 L120 96" fill="none" stroke={palette.line} strokeWidth="2.5" />
          <path d="M286 88 L340 132" fill="none" stroke={palette.line} strokeWidth="2.5" strokeDasharray="6 6" />
          <rect x="315" y="120" width="52" height="34" rx="8" fill={palette.strong} />
        </g>
      );
    case 2:
      return (
        <g>
          <path d="M90 170 A60 60 0 0 1 210 170" fill="none" stroke={palette.strong} strokeWidth="10" strokeLinecap="round" />
          <path d="M150 170 A50 50 0 0 1 250 170" fill="none" stroke={palette.line} strokeWidth="10" strokeLinecap="round" />
          <circle cx="290" cy="92" r="34" fill={palette.soft} />
          <circle cx="290" cy="92" r="14" fill={palette.strong} />
          <rect x="92" y="70" width="60" height="12" rx="6" fill={palette.line} />
          <rect x="92" y="92" width="38" height="12" rx="6" fill={palette.soft} />
        </g>
      );
    case 3:
      return (
        <g>
          <rect x="104" y="72" width="120" height="120" rx="14" fill={palette.soft} transform="rotate(-6 164 132)" />
          <rect x="150" y="64" width="120" height="120" rx="14" fill="#FFFFFF" stroke={palette.line} strokeWidth="2" transform="rotate(4 210 124)" />
          <rect x="176" y="104" width="68" height="10" rx="5" fill={palette.strong} transform="rotate(4 210 124)" />
          <rect x="176" y="126" width="46" height="8" rx="4" fill={palette.line} transform="rotate(4 210 124)" />
          <circle cx="300" cy="176" r="22" fill={palette.strong} />
        </g>
      );
    case 4:
      return (
        <g>
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={110 + col * 62}
                y={62 + row * 52}
                width={46}
                height={36}
                rx="8"
                fill={(row + col) % 2 === 0 ? palette.soft : "#FFFFFF"}
                stroke={palette.line}
                strokeWidth="2"
              />
            )),
          )}
          <circle cx="298" cy="180" r="20" fill={palette.strong} />
          <path d="M290 180 L296 186 L308 172" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 5:
      return (
        <g>
          <rect x="96" y="70" width="104" height="132" rx="10" fill="#FFFFFF" stroke={palette.line} strokeWidth="2" />
          <rect x="112" y="88" width="72" height="10" rx="5" fill={palette.strong} />
          <rect x="112" y="110" width="56" height="8" rx="4" fill={palette.soft} />
          <rect x="112" y="128" width="64" height="8" rx="4" fill={palette.soft} />
          <rect x="112" y="146" width="48" height="8" rx="4" fill={palette.soft} />
          <rect x="112" y="170" width="72" height="14" rx="7" fill={palette.line} />
          <rect x="216" y="70" width="104" height="132" rx="10" fill={palette.strong} />
          <rect x="232" y="96" width="72" height="10" rx="5" fill="#FFFFFF" opacity="0.9" />
          <rect x="232" y="118" width="52" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
          <rect x="232" y="136" width="60" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
        </g>
      );
    case 6:
      return (
        <g>
          <rect x="92" y="70" width="230" height="132" rx="14" fill="#FFFFFF" stroke={palette.line} strokeWidth="2" />
          <rect x="112" y="90" width="70" height="10" rx="5" fill={palette.strong} />
          <path
            d="M112 176 L152 150 L192 162 L232 118 L272 132 L302 104"
            fill="none"
            stroke={palette.strong}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {[
            [152, 150],
            [232, 118],
            [302, 104],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill={palette.strong} stroke="#FFFFFF" strokeWidth="2" />
          ))}
          <rect x="112" y="112" width="34" height="8" rx="4" fill={palette.soft} />
        </g>
      );
  }
}

export function PlaceholderVisual({ visual, className, label }: PlaceholderVisualProps) {
  const palette = tonePalette[visual.tone];
  return (
    <div
      className={cn(
        "relative flex items-end overflow-hidden rounded-xl",
        className,
      )}
      style={{ backgroundColor: palette.bg }}
    >
      <svg
        viewBox="0 0 400 240"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
        role="presentation"
      >
        <rect width="400" height="240" fill={palette.bg} />
        <g stroke={palette.line} strokeWidth="1" opacity="0.35">
          {[0, 1, 2, 3].map((index) => (
            <line key={`v-${index}`} x1={80 + index * 80} y1="0" x2={80 + index * 80} y2="240" />
          ))}
          {[0, 1, 2].map((index) => (
            <line key={`h-${index}`} x1="0" y1={60 + index * 60} x2="400" y2={60 + index * 60} />
          ))}
        </g>
        <PatternContent palette={palette} pattern={visual.pattern} />
      </svg>
      {label ? (
        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-card">
          {label}
        </span>
      ) : null}
    </div>
  );
}
