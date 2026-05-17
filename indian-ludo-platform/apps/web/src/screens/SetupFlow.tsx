// SetupFlow — 3 screens matching the reference mockup.
// Screen 1: board size + player count + mode
// Screen 2: pawn color selection + dice type
// Screen 3: preview + start

import React, { useState, useMemo } from "react";
import type { PlayerColor, DiceType, GameConfig } from "@ludo/game-engine";
import { getPlayerPositions } from "@ludo/game-engine";

interface Props {
  onStart: (config: GameConfig) => void;
}

type Mode = "vsAI" | "local";

type SetupPlayer = {
  playerIndex: 0 | 1 | 2 | 3;
  type: "HUMAN" | "CPU";
  color: PlayerColor;
};

const ALL_COLORS: PlayerColor[] = ["red", "blue", "green", "yellow"];

const COLOR_HEX: Record<PlayerColor, string> = {
  red: "#c0392b",
  blue: "#2471a3",
  green: "#1e8449",
  yellow: "#b7950b",
};

const COLOR_LABEL: Record<PlayerColor, string> = {
  red: "Red",
  blue: "Blue",
  green: "Green",
  yellow: "Yellow",
};

function Swatch({
  color,
  selected,
  onClick,
  disabled,
}: {
  color: PlayerColor;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 38,
        height: 38,
        borderRadius: "50%",
        background: COLOR_HEX[color],
        border: selected
          ? "3px solid var(--border-dark)"
          : "3px solid transparent",
        boxShadow: selected ? `0 0 0 2px ${COLOR_HEX[color]}88` : "none",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.35 : 1,
        outline: "none",
        transition: "transform .15s",
        transform: selected ? "scale(1.15)" : "scale(1)",
      }}
    >
      {selected && (
        <span style={{ color: "white", fontSize: 18, lineHeight: 1 }}>✓</span>
      )}
    </button>
  );
}

export function SetupFlow({ onStart }: Props) {
  const [screen, setScreen] = useState<1 | 2 | 3>(1);
  const [boardSize, setBoardSize] = useState<5 | 7>(5);
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(2);
  const [mode, setMode] = useState<Mode>("vsAI");
  const [playerColors, setColors] = useState<PlayerColor[]>([
    "red",
    "blue",
    "green",
    "yellow",
  ]);
  const [diceType, setDiceType] = useState<DiceType>("cowries");

  const usedColors = playerColors.slice(0, playerCount);

  const positions = useMemo(
    () => getPlayerPositions(playerCount),
    [playerCount],
  );

  const setupPlayers = useMemo<SetupPlayer[]>(
    () =>
      playerColors.slice(0, playerCount).map((color, idx) => ({
        playerIndex: positions[idx] as 0 | 1 | 2 | 3,
        type: mode === "vsAI" ? (idx === 0 ? "HUMAN" : "CPU") : "HUMAN",
        color,
      })),
    [playerColors, playerCount, mode, positions],
  );

  const cpuColors = setupPlayers
    .filter((player) => player.type === "CPU")
    .map((player) => player.color);

  // For vsAI: player 0 picks color, rest are CPU
  const pickColor = (playerIdx: number, color: PlayerColor) => {
    setColors((prev) => {
      const next = [...prev];
      // Swap if color already used
      const swapIdx = next.indexOf(color);
      if (swapIdx !== -1 && swapIdx !== playerIdx) {
        next[swapIdx] = next[playerIdx];
      }
      next[playerIdx] = color;
      return next;
    });
  };

  const buildConfig = (): GameConfig => {
    const names =
      mode === "vsAI"
        ? [
            "You",
            ...Array.from(
              { length: playerCount - 1 },
              (_, i) => `CPU ${i + 1}`,
            ),
          ]
        : Array.from({ length: playerCount }, (_, i) => `Player ${i + 1}`);
    return {
      boardSize,
      playerCount,
      playerNames: names,
      playerColors: playerColors.slice(0, playerCount),
      diceType,
    };
  };

  const pill = (label: string, active: boolean, onClick: () => void) => (
    <button
      onClick={onClick}
      style={{
        padding: "8px 20px",
        borderRadius: 999,
        background: active ? "var(--wood)" : "transparent",
        color: active ? "#f5edd6" : "var(--text-muted)",
        border: `2px solid ${active ? "var(--wood)" : "var(--border)"}`,
        fontSize: 14,
        cursor: "pointer",
        fontFamily: "var(--font-body)",
        fontWeight: active ? 700 : 400,
        transition: "all .15s",
      }}
    >
      {label}
    </button>
  );

  const card: React.CSSProperties = {
    background: "var(--surface)",
    border: "2px solid var(--border)",
    borderRadius: var_r_lg,
    padding: "28px 24px",
    maxWidth: 420,
    width: "100%",
    margin: "0 auto",
    boxShadow: "0 8px 32px rgba(139,105,20,0.15)",
    animation: "slideUp .3s ease",
    position: "relative",
    zIndex: 1,
  };

  // ─── Screen 1 ───────────────────────────────────────────────
  if (screen === 1)
    return (
      <div style={pageStyle}>
        <div style={card}>
          <div style={titleBlock}>
            <h1 style={title}>Chowka Bara</h1>
            <p style={subtitle}>Ashta Chamma · Indian Ludo</p>
            <p style={{ ...subtitle, fontSize: 18, fontStyle: "italic" }}>
              ಚೌಕಾ ಬಾರ
            </p>
          </div>

          <Section label="BOARD SIZE">
            <div style={row}>
              {pill("5×5  Classic", boardSize === 5, () => setBoardSize(5))}
              {pill("7×7  Advanced", boardSize === 7, () => setBoardSize(7))}
            </div>
          </Section>

          <Section label="PLAYERS">
            <div style={row}>
              {([2, 3, 4] as const).map((n) =>
                pill(`${n} Players`, playerCount === n, () =>
                  setPlayerCount(n),
                ),
              )}
            </div>
          </Section>

          <Section label="MODE">
            <div style={row}>
              {pill("vs Computer", mode === "vsAI", () => setMode("vsAI"))}
              {pill("Local Multiplayer", mode === "local", () =>
                setMode("local"),
              )}
            </div>
          </Section>

          <button style={nextBtn} onClick={() => setScreen(2)}>
            Next →
          </button>
        </div>
      </div>
    );

  // ─── Screen 2 ───────────────────────────────────────────────
  if (screen === 2)
    return (
      <div style={pageStyle}>
        <div style={card}>
          <button style={backBtn} onClick={() => setScreen(1)}>
            ← Back
          </button>
          <div style={titleBlock}>
            <h2 style={{ ...title, fontSize: 24 }}>Choose Colors</h2>
          </div>

          {mode === "vsAI" ? (
            <>
              <Section label="YOU">
                <div style={row}>
                  {ALL_COLORS.map((c) => (
                    <Swatch
                      key={c}
                      color={c}
                      selected={playerColors[0] === c}
                      onClick={() => pickColor(0, c)}
                    />
                  ))}
                </div>
              </Section>
              <div
                style={{
                  padding: "10px 0",
                  color: "var(--text-muted)",
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                CPU gets:{" "}
                {cpuColors.map((c) => (
                  <span
                    key={c}
                    style={{
                      display: "inline-block",
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: COLOR_HEX[c],
                      marginLeft: 6,
                      verticalAlign: "middle",
                    }}
                  />
                ))}
              </div>
            </>
          ) : (
            Array.from({ length: playerCount }, (_, i) => (
              <Section key={`player-${i}`} label={`PLAYER ${i + 1}`}>
                <div style={row}>
                  {ALL_COLORS.map((c) => {
                    const usedByOther = usedColors.some(
                      (uc, ui) => uc === c && ui !== i,
                    );
                    return (
                      <Swatch
                        key={c}
                        color={c}
                        selected={playerColors[i] === c}
                        disabled={usedByOther}
                        onClick={() => !usedByOther && pickColor(i, c)}
                      />
                    );
                  })}
                </div>
              </Section>
            ))
          )}

          <div
            style={{ height: 1, background: "var(--border)", margin: "20px 0" }}
          />

          <Section label="DICE TYPE">
            <div style={row}>
              {pill("🐚  Cowries", diceType === "cowries", () =>
                setDiceType("cowries"),
              )}
              {pill("🌱  Tamarind Seeds", diceType === "tamarind", () =>
                setDiceType("tamarind"),
              )}
            </div>
            <p
              style={{
                fontSize: 12,
                color: "var(--text-light)",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              {diceType === "cowries"
                ? "Traditional white cowrie shells — open side up counts"
                : "Half-cut tamarind seeds — light side up counts"}
            </p>
          </Section>

          <button style={nextBtn} onClick={() => setScreen(3)}>
            Next →
          </button>
        </div>
      </div>
    );

  // ─── Screen 3 ───────────────────────────────────────────────
  const POSITION_LABELS = ["Bottom", "Top", "Left", "Right"] as const;

  return (
    <div style={pageStyle}>
      <div style={card}>
        <button style={backBtn} onClick={() => setScreen(2)}>
          ← Back
        </button>
        <div style={titleBlock}>
          <h2 style={{ ...title, fontSize: 22 }}>Ready to Play</h2>
          <p style={subtitle}>
            {boardSize}×{boardSize} · {playerCount} Players ·{" "}
            {mode === "vsAI" ? "vs CPU" : "Local"}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginBottom: 24,
          }}
        >
          {(() => {
            let cpuCounter = 0;
            return setupPlayers.map((player, i) => {
              const cpuNumber = player.type === "CPU" ? ++cpuCounter : 0;
              const name =
                mode === "vsAI"
                  ? player.type === "HUMAN"
                    ? "You"
                    : `CPU ${cpuNumber}`
                  : `Player ${i + 1}`;
              return (
                <div
                  key={`${player.type}-${player.playerIndex}-${i}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid var(--border)",
                    background: "var(--bg-warm)",
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: COLOR_HEX[player.color],
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontWeight: 700, flex: 1 }}>{name}</span>
                  <span style={{ color: "var(--text-muted)", fontSize: 12 }}>
                    {COLOR_LABEL[player.color]} ·{" "}
                    {POSITION_LABELS[player.playerIndex]} side
                  </span>
                </div>
              );
            });
          })()}
        </div>

        <button style={nextBtn} onClick={() => onStart(buildConfig())}>
          Start Game ›
        </button>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────
const var_r_lg = "var(--r-lg)";

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--text-light)",
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "16px",
  background: "var(--bg)",
  overflowY: "auto",
};
const titleBlock: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 20,
};
const title: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: 30,
  color: "var(--wood)",
  fontWeight: 700,
  lineHeight: 1.2,
};
const subtitle: React.CSSProperties = {
  fontSize: 13,
  color: "var(--text-muted)",
  marginTop: 4,
};
const row: React.CSSProperties = { display: "flex", gap: 8, flexWrap: "wrap" };
const nextBtn: React.CSSProperties = {
  width: "100%",
  padding: "14px",
  background: "var(--wood)",
  color: "#f5edd6",
  border: "none",
  borderRadius: "var(--r-md)",
  fontSize: 16,
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "var(--font-display)",
  letterSpacing: "0.04em",
  boxShadow: "0 4px 12px rgba(107,58,31,0.35)",
};
const backBtn: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "var(--text-muted)",
  fontSize: 13,
  cursor: "pointer",
  marginBottom: 12,
  padding: 0,
};
