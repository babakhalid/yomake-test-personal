import { useState, useCallback } from 'react';

const GRID_SIZE = 10;
const MINE_COUNT = 15;
const CELL_SIZE = 32;

type Cell = {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};

const createBoard = (): Cell[][] => {
  const board: Cell[][] = Array(GRID_SIZE)
    .fill(null)
    .map(() =>
      Array(GRID_SIZE)
        .fill(null)
        .map(() => ({
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          adjacentMines: 0,
        }))
    );

  // Place mines
  let minesPlaced = 0;
  while (minesPlaced < MINE_COUNT) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    if (!board[y][x].isMine) {
      board[y][x].isMine = true;
      minesPlaced++;
    }
  }

  // Calculate adjacent mines
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!board[y][x].isMine) {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy;
            const nx = x + dx;
            if (ny >= 0 && ny < GRID_SIZE && nx >= 0 && nx < GRID_SIZE) {
              if (board[ny][nx].isMine) count++;
            }
          }
        }
        board[y][x].adjacentMines = count;
      }
    }
  }

  return board;
};

export default function Minesweeper() {
  const [board, setBoard] = useState<Cell[][]>(createBoard());
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [flagCount, setFlagCount] = useState(0);
  const [isFirstClick, setIsFirstClick] = useState(true);

  const revealCell = useCallback((board: Cell[][], x: number, y: number): Cell[][] => {
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return board;
    if (board[y][x].isRevealed || board[y][x].isFlagged) return board;

    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    newBoard[y][x].isRevealed = true;

    if (newBoard[y][x].adjacentMines === 0 && !newBoard[y][x].isMine) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dy !== 0 || dx !== 0) {
            const result = revealCell(newBoard, x + dx, y + dy);
            for (let i = 0; i < GRID_SIZE; i++) {
              for (let j = 0; j < GRID_SIZE; j++) {
                newBoard[i][j] = result[i][j];
              }
            }
          }
        }
      }
    }

    return newBoard;
  }, []);

  const checkWin = (board: Cell[][]): boolean => {
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (!board[y][x].isMine && !board[y][x].isRevealed) {
          return false;
        }
      }
    }
    return true;
  };

  const handleClick = (x: number, y: number) => {
    if (gameOver || won || board[y][x].isFlagged) return;

    // First click should never be a mine
    if (isFirstClick && board[y][x].isMine) {
      // Regenerate board until first click is safe
      let newBoard = createBoard();
      while (newBoard[y][x].isMine) {
        newBoard = createBoard();
      }
      setBoard(newBoard);
      const revealed = revealCell(newBoard, x, y);
      setBoard(revealed);
      setIsFirstClick(false);
      return;
    }

    setIsFirstClick(false);

    if (board[y][x].isMine) {
      const newBoard = board.map((row) =>
        row.map((cell) => ({
          ...cell,
          isRevealed: cell.isMine ? true : cell.isRevealed,
        }))
      );
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    const newBoard = revealCell(board, x, y);
    setBoard(newBoard);

    if (checkWin(newBoard)) {
      setWon(true);
    }
  };

  const handleRightClick = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    if (gameOver || won || board[y][x].isRevealed) return;

    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
    newBoard[y][x].isFlagged = !newBoard[y][x].isFlagged;
    setBoard(newBoard);
    setFlagCount((prev) => (newBoard[y][x].isFlagged ? prev + 1 : prev - 1));
  };

  const resetGame = () => {
    setBoard(createBoard());
    setGameOver(false);
    setWon(false);
    setFlagCount(0);
    setIsFirstClick(true);
  };

  const getCellContent = (cell: Cell): string => {
    if (cell.isFlagged) return '+';
    if (!cell.isRevealed) return '';
    if (cell.isMine) return '*';
    if (cell.adjacentMines === 0) return '';
    return cell.adjacentMines.toString();
  };

  const getCellColor = (cell: Cell): string => {
    if (cell.isFlagged) return '#fff';
    if (!cell.isRevealed) return 'transparent';
    if (cell.isMine) return '#fff';
    const colors = ['transparent', '#666', '#888', '#aaa', '#bbb', '#ccc', '#ddd', '#eee', '#fff'];
    return colors[cell.adjacentMines] || '#fff';
  };

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem' }}>
          <div>
            <p>Mines</p>
            <p className="score">{MINE_COUNT}</p>
          </div>
          <div>
            <p>Flags</p>
            <p className="score">{flagCount}</p>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          gap: '1px',
          padding: '1px',
          background: '#1a1a1a',
          border: '1px solid #222',
          margin: '0 auto',
          width: 'fit-content',
          position: 'relative',
        }}
      >
        {board.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${y}-${x}`}
              onClick={() => handleClick(x, y)}
              onContextMenu={(e) => handleRightClick(e, x, y)}
              style={{
                width: CELL_SIZE,
                height: CELL_SIZE,
                backgroundColor: cell.isRevealed
                  ? cell.isMine
                    ? '#222'
                    : '#111'
                  : '#1a1a1a',
                color: getCellColor(cell),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.85rem',
                fontWeight: '300',
                cursor: cell.isRevealed ? 'default' : 'pointer',
                transition: 'all 0.15s ease',
                userSelect: 'none',
              }}
              onMouseEnter={(e) => {
                if (!cell.isRevealed && !gameOver && !won) {
                  e.currentTarget.style.backgroundColor = '#222';
                }
              }}
              onMouseLeave={(e) => {
                if (!cell.isRevealed && !gameOver && !won) {
                  e.currentTarget.style.backgroundColor = '#1a1a1a';
                }
              }}
            >
              {getCellContent(cell)}
            </div>
          ))
        )}

        {/* Overlay */}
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
              gap: '0.5rem',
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
              {won ? 'Cleared' : 'Game Over'}
            </p>
          </div>
        )}
      </div>

      <div className="controls-info">
        <span className="control-key"><kbd>Click</kbd> Reveal</span>
        <span className="control-key"><kbd>Right Click</kbd> Flag</span>
      </div>

      <button onClick={resetGame} className="game-button">
        {gameOver || won ? 'Play Again' : 'New Game'}
      </button>
    </div>
  );
}
