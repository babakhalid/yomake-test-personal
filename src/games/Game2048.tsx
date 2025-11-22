import { useState, useEffect, useCallback } from 'react';

type Board = number[][];

const GRID_SIZE = 4;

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
  const [gameOver, setGameOver] = useState(false);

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
        setScore((prev) => prev + totalScore);
        return true;
      }

      return false;
    },
    [board]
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
  };

  const getTileColor = (value: number): string => {
    const colors: { [key: number]: string } = {
      0: '#1a1a1a',
      2: '#333',
      4: '#444',
      8: '#555',
      16: '#666',
      32: '#777',
      64: '#888',
      128: '#999',
      256: '#aaa',
      512: '#bbb',
      1024: '#ccc',
      2048: '#fff',
    };
    return colors[value] || '#fff';
  };

  return (
    <div className="game-container">
      <h2>2048</h2>
      <div className="game-info">
        <p>Score: {score}</p>
        <p>Use Arrow Keys to Move</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 80px)`,
          gap: '10px',
          margin: '20px auto',
          width: 'fit-content',
          padding: '10px',
          backgroundColor: '#000',
          border: '2px solid white',
        }}
      >
        {board.map((row, i) =>
          row.map((cell, j) => (
            <div
              key={`${i}-${j}`}
              style={{
                width: '80px',
                height: '80px',
                backgroundColor: getTileColor(cell),
                color: cell === 0 ? 'transparent' : cell >= 8 ? 'black' : 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: cell > 512 ? '24px' : '32px',
                fontWeight: 'bold',
                border: '1px solid #444',
              }}
            >
              {cell !== 0 && cell}
            </div>
          ))
        )}
      </div>

      {gameOver && (
        <div>
          <p style={{ color: 'white', textAlign: 'center' }}>Game Over!</p>
          <button onClick={resetGame} className="game-button">
            Play Again
          </button>
        </div>
      )}

      {!gameOver && (
        <button onClick={resetGame} className="game-button">
          Reset Game
        </button>
      )}
    </div>
  );
}
