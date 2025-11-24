import { useState, useEffect, useCallback } from 'react';

type Board = number[][];

const GRID_SIZE = 4;
const CELL_SIZE = 80;

const createEmptyBoard = (): Board => {
  return Array(GRID_SIZE)
    .fill(null)
    .map(() => Array(GRID_SIZE).fill(0));
};

const addRandomTile = (board: Board): Board => {
  const emptyTiles: [number, number][] = [];
  board.forEach((row, i) => {
    row.forEach((cell, j) => {
      if (cell === 0) emptyTiles.push([i, j]);
    });
  });

  if (emptyTiles.length === 0) return board;

  const [row, col] = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
  const newBoard = board.map((r) => [...r]);
  newBoard[row][col] = Math.random() < 0.9 ? 2 : 4;
  return newBoard;
};

const initializeBoard = (): Board => {
  let board = createEmptyBoard();
  board = addRandomTile(board);
  board = addRandomTile(board);
  return board;
};

const slide = (row: number[]): { row: number[]; score: number } => {
  const filtered = row.filter((num) => num !== 0);
  let score = 0;

  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered[i + 1] = 0;
    }
  }

  const newRow = filtered.filter((num) => num !== 0);
  while (newRow.length < GRID_SIZE) {
    newRow.push(0);
  }

  return { row: newRow, score };
};

export default function Game2048() {
  const [board, setBoard] = useState<Board>(initializeBoard());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const move = useCallback(
    (direction: 'up' | 'down' | 'left' | 'right'): boolean => {
      let newBoard = board.map((row) => [...row]);
      let moved = false;
      let totalScore = 0;

      if (direction === 'left') {
        for (let i = 0; i < GRID_SIZE; i++) {
          const { row, score } = slide(newBoard[i]);
          if (JSON.stringify(row) !== JSON.stringify(newBoard[i])) moved = true;
          newBoard[i] = row;
          totalScore += score;
        }
      } else if (direction === 'right') {
        for (let i = 0; i < GRID_SIZE; i++) {
          const reversed = [...newBoard[i]].reverse();
          const { row, score } = slide(reversed);
          if (JSON.stringify(row) !== JSON.stringify(reversed)) moved = true;
          newBoard[i] = row.reverse();
          totalScore += score;
        }
      } else if (direction === 'up') {
        for (let j = 0; j < GRID_SIZE; j++) {
          const column = newBoard.map((row) => row[j]);
          const { row, score } = slide(column);
          if (JSON.stringify(row) !== JSON.stringify(column)) moved = true;
          for (let i = 0; i < GRID_SIZE; i++) {
            newBoard[i][j] = row[i];
          }
          totalScore += score;
        }
      } else if (direction === 'down') {
        for (let j = 0; j < GRID_SIZE; j++) {
          const column = newBoard.map((row) => row[j]).reverse();
          const { row, score } = slide(column);
          if (JSON.stringify(row) !== JSON.stringify(column)) moved = true;
          const reversedRow = row.reverse();
          for (let i = 0; i < GRID_SIZE; i++) {
            newBoard[i][j] = reversedRow[i];
          }
          totalScore += score;
        }
      }

      if (moved) {
        newBoard = addRandomTile(newBoard);
        setBoard(newBoard);
        const newScore = score + totalScore;
        setScore(newScore);
        setBestScore((prev) => Math.max(prev, newScore));

        // Check for 2048
        if (!won && newBoard.some((row) => row.includes(2048))) {
          setWon(true);
        }

        return true;
      }

      return false;
    },
    [board, score, won]
  );

  const checkGameOver = useCallback((): boolean => {
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (board[i][j] === 0) return false;
        if (j < GRID_SIZE - 1 && board[i][j] === board[i][j + 1]) return false;
        if (i < GRID_SIZE - 1 && board[i][j] === board[i + 1][j]) return false;
      }
    }
    return true;
  }, [board]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return;

      let moved = false;
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          moved = move('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          moved = move('down');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          moved = move('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          moved = move('right');
          break;
      }

      if (moved && checkGameOver()) {
        setGameOver(true);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [move, gameOver, checkGameOver]);

  const resetGame = () => {
    setBoard(initializeBoard());
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  const getTileStyle = (value: number): { bg: string; color: string } => {
    if (value === 0) return { bg: '#111', color: 'transparent' };
    if (value <= 4) return { bg: '#222', color: '#888' };
    if (value <= 16) return { bg: '#333', color: '#aaa' };
    if (value <= 64) return { bg: '#444', color: '#ccc' };
    if (value <= 256) return { bg: '#666', color: '#fff' };
    if (value <= 1024) return { bg: '#888', color: '#fff' };
    return { bg: '#fff', color: '#000' };
  };

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem' }}>
          <div>
            <p>Score</p>
            <p className="score">{score}</p>
          </div>
          <div>
            <p>Best</p>
            <p className="score">{bestScore}</p>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          gap: '4px',
          margin: '0 auto',
          width: 'fit-content',
          padding: '4px',
          backgroundColor: '#0a0a0a',
          border: '1px solid #222',
          position: 'relative',
        }}
      >
        {board.map((row, i) =>
          row.map((cell, j) => {
            const style = getTileStyle(cell);
            return (
              <div
                key={`${i}-${j}`}
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: style.bg,
                  color: style.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: cell > 512 ? '1.25rem' : '1.5rem',
                  fontWeight: '200',
                  transition: 'all 0.15s ease',
                }}
              >
                {cell !== 0 && cell}
              </div>
            );
          })
        )}

        {/* Win/Game Over Overlay */}
        {(gameOver || won) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
            }}
          >
            <p
              style={{
                fontSize: '0.8rem',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                color: won ? '#fff' : '#666',
              }}
            >
              {won ? 'You Win!' : 'Game Over'}
            </p>
            <p style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>
              {score}
            </p>
          </div>
        )}
      </div>

      <div className="controls-info">
        <span className="control-key"><kbd>↑</kbd> Up</span>
        <span className="control-key"><kbd>↓</kbd> Down</span>
        <span className="control-key"><kbd>←</kbd> Left</span>
        <span className="control-key"><kbd>→</kbd> Right</span>
      </div>

      <button onClick={resetGame} className="game-button">
        {gameOver ? 'Play Again' : 'New Game'}
      </button>
    </div>
  );
}
