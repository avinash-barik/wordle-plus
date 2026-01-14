import { useEffect, useRef, useState } from "react";

function App() {
  const ROWS = 6;
  const COLS = 5;

  const inputRef = useRef(null);

  /* =====================
     GAME STATE
  ===================== */
  const [grid, setGrid] = useState(
    Array.from({ length: ROWS }, () => Array(COLS).fill(""))
  );
  const [colors, setColors] = useState(
    Array.from({ length: ROWS }, () => Array(COLS).fill(""))
  );
  const [currentRow, setCurrentRow] = useState(0);
  const [currentCol, setCurrentCol] = useState(0);

  /* =====================
     HINT STATE
  ===================== */
  const [hint, setHint] = useState("");
  const [hintSource, setHintSource] = useState("");
  const [hintsLeft, setHintsLeft] = useState(2);
  const [gameStarted, setGameStarted] = useState(false);

  /* =====================
     UI STATE
  ===================== */
  const [flipRow, setFlipRow] = useState(null);
  const [shakeRow, setShakeRow] = useState(null);

  // 🌙 Dark mode (persistent)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  /* =====================
     START GAME
  ===================== */
  useEffect(() => {
    const startGame = async () => {
      await fetch("http://localhost:5000/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty: "medium" }),
      });
      setGameStarted(true);
      setHintsLeft(2);
    };

    startGame();
    inputRef.current.focus();
  }, []);

  /* =====================
     DARK MODE EFFECT
  ===================== */
  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  /* =====================
     KEY HANDLER
  ===================== */
  const handleKeyDown = async (e) => {
    if (e.key === "Backspace" && currentCol > 0) {
      const newGrid = grid.map((r) => [...r]);
      newGrid[currentRow][currentCol - 1] = "";
      setGrid(newGrid);
      setCurrentCol(currentCol - 1);
      return;
    }

    if (/^[a-zA-Z]$/.test(e.key) && currentCol < COLS) {
      const newGrid = grid.map((r) => [...r]);
      newGrid[currentRow][currentCol] = e.key.toUpperCase();
      setGrid(newGrid);
      setCurrentCol(currentCol + 1);
      return;
    }

    if (e.key === "Enter") {
      if (currentCol !== COLS) {
        setShakeRow(null);
        setTimeout(() => setShakeRow(currentRow), 10);
        setTimeout(() => setShakeRow(null), 500);
        return;
      }

      const guess = grid[currentRow].join("");

      const res = await fetch("http://localhost:5000/api/game/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess }),
      });

      const data = await res.json();
      if (!data.result) return;

      setFlipRow(null);
      setTimeout(() => setFlipRow(currentRow), 10);

      setTimeout(() => {
        const newColors = colors.map((r) => [...r]);
        newColors[currentRow] = data.result;
        setColors(newColors);
        setFlipRow(null);

        if (data.status === "WIN") {
          alert("🎉 You Win!");
          return;
        }

        if (data.status === "LOSE") {
          alert(`❌ You Lose! Word was ${data.secretWord}`);
          return;
        }

        setCurrentRow((r) => r + 1);
        setCurrentCol(0);
      }, 700);
    }
  };

  /* =====================
     FETCH HINT
  ===================== */
  const fetchHint = async () => {
    const res = await fetch("http://localhost:5000/api/game/hint");
    const data = await res.json();
    if (!res.ok) return alert(data.message);

    setHint(data.hint);
    setHintSource(data.source);
    setHintsLeft(data.hintsLeft);
  };

  const getBgColor = (c) => {
    if (c === "green") return "#6aaa64";
    if (c === "yellow") return "#c9b458";
    if (c === "gray") return "#787c7e";
    return "transparent";
  };

  return (
    <div
      style={{ textAlign: "center", marginTop: "30px" }}
      onClick={() => inputRef.current.focus()}
    >
      <h1>Wordle Plus 🎮</h1>

      {/* 🌙 DARK MODE TOGGLE */}
      <button
        onClick={() => setDarkMode((d) => !d)}
        style={{ marginBottom: "15px", padding: "6px 12px" }}
      >
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      <input
        ref={inputRef}
        onKeyDown={handleKeyDown}
        style={{ opacity: 0, position: "absolute" }}
      />

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          gap: "10px",
          width: "260px",
          margin: "30px auto",
        }}
      >
        {grid.map((row, rIdx) => (
          <div
            key={rIdx}
            className={`row ${shakeRow === rIdx ? "shake" : ""}`}
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${COLS}, 1fr)`,
              gap: "10px",
            }}
          >
            {row.map((cell, cIdx) => (
              <div
                key={cIdx}
                className={`tile ${flipRow === rIdx ? "flip" : ""}`}
                style={{
                  backgroundColor: getBgColor(colors[rIdx][cIdx]),
                  color: colors[rIdx][cIdx] ? "white" : "inherit",
                }}
              >
                {cell}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* HINT BUTTON */}
      <button
        onClick={fetchHint}
        disabled={!gameStarted || hintsLeft === 0}
        style={{
          padding: "8px 14px",
          cursor: !gameStarted || hintsLeft === 0 ? "not-allowed" : "pointer",
          opacity: !gameStarted || hintsLeft === 0 ? 0.6 : 1,
        }}
      >
        Get Hint ({hintsLeft} left)
      </button>

      {hint && (
        <p style={{ marginTop: "10px", fontStyle: "italic" }}>
          💡 Hint ({hintSource}): {hint}
        </p>
      )}
    </div>
  );
}

export default App;
