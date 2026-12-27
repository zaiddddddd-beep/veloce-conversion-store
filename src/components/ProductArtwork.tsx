import React from "react";
import { ArtworkKind } from "@/lib/types";

interface ProductArtworkProps {
  kind: ArtworkKind;
  primaryHex?: string;
  secondaryHex?: string;
  mode?: "studio" | "blueprint";
  className?: string;
}

export function ProductArtwork({
  kind,
  primaryHex = "#242322",
  secondaryHex = "#c85a32",
  mode = "studio",
  className = "w-full h-full",
}: ProductArtworkProps) {
  const isBlueprint = mode === "blueprint";
  const bg = isBlueprint ? "#171614" : "#f3f1ed";
  const stroke = isBlueprint ? "#d4cec2" : "#171614";
  const fillPrimary = isBlueprint ? "transparent" : primaryHex;
  const fillSecondary = isBlueprint ? "#c85a32" : secondaryHex;
  const subtle = isBlueprint ? "rgba(212,206,194,0.16)" : "rgba(23,22,20,0.08)";

  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`${kind} product illustration`}
    >
      {/* Studio backdrop */}
      <rect width="400" height="300" fill={bg} />

      {/* Subtle architectural grid */}
      <g stroke={subtle} strokeWidth="1">
        <line x1="0" y1="60" x2="400" y2="60" />
        <line x1="0" y1="150" x2="400" y2="150" />
        <line x1="0" y1="240" x2="400" y2="240" />
        <line x1="80" y1="0" x2="80" y2="300" />
        <line x1="200" y1="0" x2="200" y2="300" />
        <line x1="320" y1="0" x2="320" y2="300" />
      </g>

      {/* Soft ground shadow in studio mode */}
      {!isBlueprint && (
        <ellipse cx="200" cy="242" rx="128" ry="14" fill="rgba(23,22,20,0.09)" />
      )}

      {kind === "keyboard-compact" && (
        <g>
          <rect
            x="54"
            y="88"
            width="292"
            height="128"
            rx="12"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect
            x="64"
            y="98"
            width="272"
            height="108"
            rx="6"
            fill={isBlueprint ? "transparent" : "rgba(255,255,255,0.06)"}
            stroke={subtle}
            strokeWidth="1"
          />
          {/* Key rows */}
          {[0, 1, 2, 3].map((row) =>
            Array.from({ length: 12 }).map((_, col) => {
              const isAccent =
                (row === 0 && col === 0) || (row === 2 && col === 11);
              return (
                <rect
                  key={`${row}-${col}`}
                  x={72 + col * 20}
                  y={106 + row * 21}
                  width="16"
                  height="16"
                  rx="3"
                  fill={
                    isAccent
                      ? fillSecondary
                      : isBlueprint
                      ? "transparent"
                      : "#faf9f7"
                  }
                  fillOpacity={isAccent ? 1 : 0.9}
                  stroke={stroke}
                  strokeWidth="1.2"
                />
              );
            })
          )}
          {/* Spacebar row */}
          <rect
            x="72"
            y="190"
            width="42"
            height="12"
            rx="3"
            fill={isBlueprint ? "transparent" : "#faf9f7"}
            stroke={stroke}
            strokeWidth="1.2"
          />
          <rect
            x="120"
            y="190"
            width="126"
            height="12"
            rx="3"
            fill={isBlueprint ? "transparent" : "#faf9f7"}
            stroke={stroke}
            strokeWidth="1.2"
          />
          <rect
            x="252"
            y="190"
            width="56"
            height="12"
            rx="3"
            fill={isBlueprint ? "transparent" : "#faf9f7"}
            stroke={stroke}
            strokeWidth="1.2"
          />
          {/* Brass Rotary Knob */}
          <circle
            cx="322"
            cy="114"
            r="10"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <circle cx="322" cy="114" r="4" fill={bg} />
        </g>
      )}

      {kind === "keyboard-split" && (
        <g>
          {/* Left half */}
          <g transform="rotate(-7 130 155)">
            <rect
              x="58"
              y="100"
              width="124"
              height="108"
              rx="12"
              fill={fillPrimary}
              stroke={stroke}
              strokeWidth="2"
            />
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3, 4].map((c) => (
                <rect
                  key={`l-${r}-${c}`}
                  x={70 + c * 21}
                  y={112 + r * 20}
                  width="16"
                  height="15"
                  rx="3"
                  fill={
                    r === 3 && c === 4
                      ? fillSecondary
                      : isBlueprint
                      ? "transparent"
                      : "#faf9f7"
                  }
                  stroke={stroke}
                  strokeWidth="1.2"
                />
              ))
            )}
          </g>
          {/* Right half */}
          <g transform="rotate(7 270 155)">
            <rect
              x="218"
              y="100"
              width="124"
              height="108"
              rx="12"
              fill={fillPrimary}
              stroke={stroke}
              strokeWidth="2"
            />
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3, 4].map((c) => (
                <rect
                  key={`r-${r}-${c}`}
                  x={230 + c * 21}
                  y={112 + r * 20}
                  width="16"
                  height="15"
                  rx="3"
                  fill={
                    r === 3 && c === 0
                      ? fillSecondary
                      : isBlueprint
                      ? "transparent"
                      : "#faf9f7"
                  }
                  stroke={stroke}
                  strokeWidth="1.2"
                />
              ))
            )}
          </g>
        </g>
      )}

      {kind === "lamp-bar" && (
        <g>
          {/* Subtle light cone */}
          {!isBlueprint && (
            <polygon
              points="76,122 324,122 365,245 35,245"
              fill={fillSecondary}
              fillOpacity="0.16"
            />
          )}
          {/* Bar housing */}
          <rect
            x="68"
            y="104"
            width="264"
            height="18"
            rx="9"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Clamp */}
          <path
            d="M178 104 L178 86 L222 86 L222 104"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect
            x="188"
            y="122"
            width="24"
            height="14"
            rx="3"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="1.8"
          />
          {/* Wireless Puck */}
          <circle
            cx="200"
            cy="212"
            r="26"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <circle
            cx="200"
            cy="212"
            r="17"
            fill="none"
            stroke={fillSecondary}
            strokeWidth="2.5"
            strokeDasharray="68 40"
          />
          <circle cx="200" cy="212" r="4" fill={fillSecondary} />
        </g>
      )}

      {kind === "lamp-desk" && (
        <g>
          {!isBlueprint && (
            <polygon
              points="210,104 294,126 330,242 155,242"
              fill="#f5c26b"
              fillOpacity="0.18"
            />
          )}
          {/* Weighted Base */}
          <rect
            x="96"
            y="222"
            width="92"
            height="16"
            rx="8"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Lower Arm */}
          <line
            x1="142"
            y1="222"
            x2="118"
            y2="128"
            stroke={fillPrimary}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1="142"
            y1="222"
            x2="118"
            y2="128"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Upper Arm */}
          <line
            x1="118"
            y1="128"
            x2="246"
            y2="92"
            stroke={fillPrimary}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle
            cx="118"
            cy="128"
            r="8"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Shade */}
          <path
            d="M214 96 C230 74, 278 78, 294 114 L208 106 Z"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
        </g>
      )}

      {kind === "desk-mat" && (
        <g>
          <polygon
            points="64,114 336,114 358,218 42,218"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Leather accent tab */}
          <polygon
            points="278,196 326,196 330,214 282,214"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
          {/* Minimal embossed brand mark */}
          <line
            x1="76"
            y1="132"
            x2="324"
            y2="132"
            stroke={isBlueprint ? stroke : "rgba(255,255,255,0.16)"}
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
        </g>
      )}

      {kind === "headphones" && (
        <g>
          {/* Headband arc */}
          <path
            d="M116 170 C116 86, 284 86, 284 170"
            fill="none"
            stroke={fillPrimary}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M116 170 C116 86, 284 86, 284 170"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Inner suspension strap */}
          <path
            d="M134 146 C155 110, 245 110, 266 146"
            fill="none"
            stroke={fillSecondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Left Earcup */}
          <rect
            x="98"
            y="156"
            width="38"
            height="68"
            rx="16"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect
            x="130"
            y="164"
            width="12"
            height="52"
            rx="6"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
          {/* Right Earcup */}
          <rect
            x="264"
            y="156"
            width="38"
            height="68"
            rx="16"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect
            x="258"
            y="164"
            width="12"
            height="52"
            rx="6"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
        </g>
      )}

      {kind === "mic-condenser" && (
        <g>
          {/* Mic Capsule Body */}
          <rect
            x="166"
            y="68"
            width="68"
            height="122"
            rx="34"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Grille lines */}
          {[88, 98, 108, 118, 128].map((y) => (
            <line
              key={y}
              x1="176"
              y1={y}
              x2="224"
              y2={y}
              stroke={isBlueprint ? stroke : "rgba(255,255,255,0.28)"}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
          {/* Mute ring */}
          <rect
            x="166"
            y="150"
            width="68"
            height="6"
            fill={fillSecondary}
          />
          {/* Yoke mount */}
          <path
            d="M150 132 L150 182 C150 208, 250 208, 250 182 L250 132"
            fill="none"
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Stand stem & base */}
          <line x1="200" y1="204" x2="200" y2="232" stroke={stroke} strokeWidth="6" />
          <rect
            x="152"
            y="228"
            width="96"
            height="12"
            rx="6"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
        </g>
      )}

      {kind === "monitor-stand" && (
        <g>
          {/* Top Walnut Slab */}
          <rect
            x="48"
            y="124"
            width="304"
            height="20"
            rx="4"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Steel Legs */}
          <rect
            x="76"
            y="144"
            width="14"
            height="66"
            rx="2"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <rect
            x="310"
            y="144"
            width="14"
            height="66"
            rx="2"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.8"
          />
          {/* Sub-shelf tray */}
          <rect
            x="120"
            y="174"
            width="160"
            height="10"
            rx="2"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.6"
          />
          {/* Wood grain detail */}
          <line
            x1="64"
            y1="134"
            x2="210"
            y2="134"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />
          <line
            x1="240"
            y1="134"
            x2="334"
            y2="134"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />
        </g>
      )}

      {kind === "usb-dock" && (
        <g>
          {/* Extruded Chassis */}
          <rect
            x="72"
            y="128"
            width="256"
            height="58"
            rx="10"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Front Fascia */}
          <rect
            x="82"
            y="138"
            width="236"
            height="38"
            rx="6"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
          {/* SD Card Slot */}
          <rect x="98" y="153" width="38" height="6" rx="2" fill={bg} />
          {/* USB-C Ports */}
          <rect x="154" y="152" width="18" height="8" rx="4" fill={bg} />
          <rect x="184" y="152" width="18" height="8" rx="4" fill={bg} />
          {/* USB-A Port */}
          <rect x="218" y="151" width="26" height="10" rx="2" fill={bg} />
          {/* Audio Jack */}
          <circle cx="266" cy="156" r="5" fill={bg} />
          {/* Status LED */}
          <circle cx="298" cy="156" r="3.5" fill="#c85a32" />
        </g>
      )}

      {kind === "wrist-rest" && (
        <g>
          <path
            d="M64 176 L80 138 L320 138 L336 176 Z"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="64"
            y="176"
            width="272"
            height="14"
            rx="3"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          <line
            x1="96"
            y1="156"
            x2="296"
            y2="156"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
          />
        </g>
      )}

      {kind === "cable-coiled" && (
        <g>
          {/* Straight lead */}
          <path
            d="M58 156 L112 156"
            stroke={fillPrimary}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Tight coil loops */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <ellipse
              key={i}
              cx={124 + i * 14}
              cy="156"
              rx="8"
              ry="24"
              fill="none"
              stroke={fillPrimary}
              strokeWidth="6"
            />
          ))}
          {/* Aviator Coupler */}
          <rect
            x="252"
            y="146"
            width="44"
            height="20"
            rx="4"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          <line x1="274" y1="146" x2="274" y2="166" stroke={stroke} strokeWidth="2" />
          {/* USB-C Plug */}
          <path
            d="M296 156 L336 156"
            stroke={fillPrimary}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <rect
            x="332"
            y="150"
            width="14"
            height="12"
            rx="2"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
        </g>
      )}

      {kind === "desk-tray" && (
        <g>
          <rect
            x="78"
            y="112"
            width="244"
            height="92"
            rx="16"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect
            x="92"
            y="126"
            width="216"
            height="64"
            rx="10"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="1.5"
          />
          {/* Minimal pen silhouette inside */}
          <rect
            x="116"
            y="152"
            width="146"
            height="10"
            rx="5"
            fill={bg}
            stroke={stroke}
            strokeWidth="1.4"
          />
        </g>
      )}

      {kind === "macropad" && (
        <g>
          <rect
            x="116"
            y="84"
            width="168"
            height="136"
            rx="14"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Dual Rotary Encoders */}
          <circle
            cx="162"
            cy="122"
            r="20"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          <circle cx="162" cy="122" r="8" fill={bg} />
          <circle
            cx="238"
            cy="122"
            r="20"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          <circle cx="238" cy="122" r="8" fill={bg} />
          {/* 6 Mechanical Keys */}
          {[0, 1].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`m-${r}-${c}`}
                x={136 + c * 46}
                y={156 + r * 28}
                width="36"
                height="20"
                rx="4"
                fill={isBlueprint ? "transparent" : "#faf9f7"}
                stroke={stroke}
                strokeWidth="1.5"
              />
            ))
          )}
        </g>
      )}

      {kind === "laptop-stand" && (
        <g>
          {/* Base */}
          <path
            d="M116 218 L138 158 L262 158 L284 218 Z"
            fill={fillPrimary}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Vertical Laptop */}
          <rect
            x="186"
            y="66"
            width="28"
            height="126"
            rx="6"
            fill={fillSecondary}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Felt Cushion Lines */}
          <line x1="180" y1="158" x2="180" y2="202" stroke={bg} strokeWidth="3" />
          <line x1="220" y1="158" x2="220" y2="202" stroke={bg} strokeWidth="3" />
        </g>
      )}

      {/* Minimalist studio corner index mark */}
      <text
        x="24"
        y="280"
        fill={isBlueprint ? "#b5ada0" : "#8f8678"}
        fontSize="10"
        fontFamily="monospace"
        letterSpacing="1.5"
      >
        VELOCE STUDIO // {isBlueprint ? "SPEC VIEW" : "SERIES 03"}
      </text>
    </svg>
  );
}
