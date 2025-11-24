import { useState, useEffect, useCallback } from 'react';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const CELL_SIZE = 24;

const TETROMINOES = {
  I: { shape: [[1, 1, 1, 1]], color: '#fff' },
  O: { shape: [[1, 1], [1, 1]], color: '#ccc' },
  T: { shape: [[0, 1, 0], [1, 1, 1]], color: '#aaa' },
  S: { shape: [[0, 1, 1], [1, 1, 0]], color: '#888' },
  Z: { shape: [[1, 1, 0], [0, 1, 1]], color: '#666' },
  J: { shape: [[1, 0, 0], [1, 1, 1]], color: '#555' },
  L: { shape: [[0, 0, 1], [1, 1, 1]], color: '#444' },
};

type TetrominoType = keyof typeof TETROMINOES;
type Board = (string | null)[][];

const createEmptyBoard = (): Board => {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
};

const getRandomTetromino = (): TetrominoType => {
  const types = Object.keys(TETROMINOES) as TetrominoType[];
  return types[Math.floor(Math.random() * types.length)];
};

export default function Tetris() {
  const [board, setBoard] = useState<Board>(createEmptyBoard());
  const [currentPiece, setCurrentPiece] = useState<{
    type: TetrominoType;
    shape: number[][];
    x: number;
    y: number;
  } | null>(null);
  const [nextPiece, setNextPiece] = useState<TetrominoType>(getRandomTetromino());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const spawnPiece = useCallback(() => {
    const type = nextPiece;
    const tetromino = TETROMINOES[type];
    setCurrentPiece({
      type,
      shape: tetromino.shape,
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(tetromino.shape[0].length / 2),
      y: 0,
    });
    setNextPiece(getRandomTetromino());
  }, [nextPiece]);

  const isValidMove = useCallback((shape: number[][], x: number, y: number): boolean => {
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const newX = x + col;
          const newY = y + row;
          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
            return false;
          }
          if (newY >= 0 && board[newY][newX]) {
            return false;
          }
        }
      }
    }
    return true;
  }, [board]);

  const rotatePiece = useCallback(() => {
    if (!currentPiece) return;

    const rotated = currentPiece.shape[0].map((_, colIndex) =>
      currentPiece.shape.map((row) => row[colIndex]).reverse()
    );

    if (isValidMove(rotated, currentPiece.x, currentPiece.y)) {
      setCurrentPiece({ ...currentPiece, shape: rotated });
    }
  }, [currentPiece, isValidMove]);

  const movePiece = useCallback((dx: number, dy: number): boolean => {
    if (!currentPiece) return false;

    if (isValidMove(currentPiece.shape, currentPiece.x + dx, currentPiece.y + dy)) {
      setCurrentPiece({
        ...currentPiece,
        x: currentPiece.x + dx,
        y: currentPiece.y + dy,
      });
      return true;
    }
    return false;
  }, [currentPiece, isValidMove]);

  const lockPiece = useCallback(() => {
    if (!currentPiece) return;

    const newBoard = board.map((row) => [...row]);
    const color = TETROMINOES[currentPiece.type].color;

    for (let row = 0; row < currentPiece.shape.length; row++) {
      for (let col = 0; col < currentPiece.shape[row].length; col++) {
        if (currentPiece.shape[row][col]) {
          const y = currentPiece.y + row;
          const x = currentPiece.x + col;
          if (y < 0) {
            setGameOver(true);
            setIsPlaying(false);
            return;
          }
          newBoard[y][x] = color;
        }
      }
    }

    // Clear completed lines
    let clearedLines = 0;
    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (newBoard[row].every((cell) => cell !== null)) {
        newBoard.splice(row, 1);
        newBoard.unshift(Array(BOARD_WIDTH).fill(null));
        clearedLines++;
        row++;
      }
    }

    if (clearedLines > 0) {
      const points = [0, 100, 300, 500, 800][clearedLines] * level;
      setScore((prev) => prev + points);
      setLines((prev) => {
        const newLines = prev + clearedLines;
        setLevel(Math.floor(newLines / 10) + 1);
        return newLines;
      });
    }

    setBoard(newBoard);
    setCurrentPiece(null);
  }, [currentPiece, board, level]);

  useEffect(() => {
    if (!currentPiece && isPlaying && !gameOver) {
      spawnPiece();
    }
  }, [currentPiece, isPlaying, gameOver, spawnPiece]);

  useEffect(() => {
    if (!isPlaying || gameOver || !currentPiece) return;

    const speed = Math.max(100, 1000 - (level - 1) * 100);
    const interval = setInterval(() => {
      if (!movePiece(0, 1)) {
        lockPiece();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, currentPiece, level, movePiece, lockPiece]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          movePiece(-1, 0);
          break;
        case 'ArrowRight':
          e.preventDefault();
          movePiece(1, 0);
          break;
        case 'ArrowDown':
          e.preventDefault();
          movePiece(0, 1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          rotatePiece();
          break;
        case ' ':
          e.preventDefault();
          while (movePiece(0, 1)) {}
          lockPiece();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, gameOver, movePiece, rotatePiece, lockPiece]);

  const startGame = () => {
    setBoard(createEmptyBoard());
    setCurrentPiece(null);
    setNextPiece(getRandomTetromino());
    setScore(0);
    setLines(0);
    setLevel(1);
    setGameOver(false);
    setIsPlaying(true);
  };

  const renderBoard = () => {
    const displayBoard = board.map((row) => [...row]);

    // Add current piece to display
    if (currentPiece) {
      const color = TETROMINOES[currentPiece.type].color;
      for (let row = 0; row < currentPiece.shape.length; row++) {
        for (let col = 0; col < currentPiece.shape[row].length; col++) {
          if (currentPiece.shape[row][col]) {
            const y = currentPiece.y + row;
            const x = currentPiece.x + col;
            if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
              displayBoard[y][x] = color;
            }
          }
        }
      }
    }

    return displayBoard;
  };

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
          <div>
            <p>Score</p>
            <p className="score">{score}</p>
          </div>
          <div>
            <p>Lines</p>
            <p className="score">{lines}</p>
          </div>
          <div>
            <p>Level</p>
            <p className="score">{level}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', alignItems: 'flex-start' }}>
        {/* Main board */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${BOARD_WIDTH}, ${CELL_SIZE}px)`,
            gap: '1px',
            padding: '1px',
            background: '#1a1a1a',
            border: '1px solid #222',
            position: 'relative',
          }}
        >
          {renderBoard().map((row, y) =>
            row.map((cell, x) => (
              <div
                key={`${y}-${x}`}
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: cell || '#0a0a0a',
                  transition: 'background-color 0.1s ease',
                }}
              />
            ))
          )}

          {/* Game Over Overlay */}
          {gameOver && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.95)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
              }}
            >
              <p style={{ fontSize: '0.8rem', letterSpacing: '3px', textTransform: 'uppercase', color: '#666' }}>
                Game Over
              </p>
              <p style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>
                {score}
              </p>
            </div>
          )}

          {/* Start Overlay */}
          {!isPlaying && !gameOver && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <p style={{ fontSize: '0.7rem', letterSpacing: '3px', textTransform: 'uppercase', color: '#666' }}>
                Press Start
              </p>
            </div>
          )}
        </div>

        {/* Next piece preview */}
        <div style={{ padding: '1rem', background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#444', marginBottom: '1rem', textAlign: 'center' }}>
            Next
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(4, 16px)`,
              gap: '1px',
              padding: '8px',
            }}
          >
            {Array(4).fill(null).map((_, y) =>
              Array(4).fill(null).map((_, x) => {
                const shape = TETROMINOES[nextPiece].shape;
                const color = TETROMINOES[nextPiece].color;
                const isActive = shape[y]?.[x] === 1;
                return (
                  <div
                    key={`${y}-${x}`}
                    style={{
                      width: 16,
                      height: 16,
                      backgroundColor: isActive ? color : 'transparent',
                    }}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="controls-info">
        <span className="control-key"><kbd>←</kbd><kbd>→</kbd> Move</span>
        <span className="control-key"><kbd>↑</kbd> Rotate</span>
        <span className="control-key"><kbd>↓</kbd> Soft Drop</span>
        <span className="control-key"><kbd>Space</kbd> Hard Drop</span>
      </div>

      <button onClick={startGame} className="game-button">
        {gameOver ? 'Play Again' : isPlaying ? 'Restart' : 'Start Game'}
      </button>
    </div>
  );
}
