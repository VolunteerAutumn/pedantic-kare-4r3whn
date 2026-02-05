import { useState, useEffect } from "react";
import sylveonSprite from "./assets/sylveon.png";
import vaporeonSprite from "./assets/vaporeon.png";
import umbreonSprite from "./assets/umbreon.png";

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) return;

    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else if (squares.every(Boolean)) {
    status = "Draw!";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [botEnabled, setBotEnabled] = useState(true);
  const [difficulty, setDifficulty] = useState("easy"); // easy | normal | hard
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  // ================= BOT PLAY =================
  useEffect(() => {
    if (!botEnabled || xIsNext || calculateWinner(currentSquares)) return;

    const timeout = setTimeout(() => {
      const move = getBotMove(currentSquares, difficulty);
      if (move !== undefined) {
        const next = currentSquares.slice();
        next[move] = "O";
        handlePlay(next);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [botEnabled, xIsNext, currentSquares, difficulty]);

  // ================= GAME LOGIC =================
  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function resetGame() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  const winner = calculateWinner(currentSquares);
  const isDraw = currentSquares.every(Boolean) && !winner;

  // ================= SPRITE IMAGE =================
  // Determine sprite based on difficulty
  const spriteSrc =
  difficulty === "easy"
    ? require("./assets/sylveon.png")
    : difficulty === "normal"
    ? require("./assets/vaporeon.png")
    : require("./assets/umbreon.png");


  return (
    <div className={`game ${difficulty}`}>
      <div className="controls">
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="easy">Easy (Sylveon)</option>
          <option value="normal">Normal (Vaporeon)</option>
          <option value="hard">Hard (Umbreon)</option>
        </select>

        <label>
          <input
            type="checkbox"
            checked={botEnabled}
            onChange={(e) => setBotEnabled(e.target.checked)}
          />
          Bot Play
        </label>
      </div>

      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>

      {(winner || isDraw) && (
        <button className="play-again" onClick={resetGame}>
          Play Again
        </button>
      )}

      <div className="sprite-container">
        <img src={spriteSrc} alt="pokemon sprite" className="pokemon-sprite" />
      </div>
    </div>
  );
}

// ================= WINNER CALCULATION =================
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

// ================= BOT MOVE LOGIC =================
function getBotMove(squares, difficulty) {
  const empty = squares
    .map((v, i) => (v === null ? i : null))
    .filter((v) => v !== null);

  if (difficulty === "easy") {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  if (difficulty === "normal") {
    // win if possible
    for (let i of empty) {
      const copy = squares.slice();
      copy[i] = "O";
      if (calculateWinner(copy)) return i;
    }
    return empty[Math.floor(Math.random() * empty.length)];
  }

  if (difficulty === "hard") {
    // win
    for (let i of empty) {
      const copy = squares.slice();
      copy[i] = "O";
      if (calculateWinner(copy)) return i;
    }
    // block X
    for (let i of empty) {
      const copy = squares.slice();
      copy[i] = "X";
      if (calculateWinner(copy)) return i;
    }
    return empty[Math.floor(Math.random() * empty.length)];
  }
}
