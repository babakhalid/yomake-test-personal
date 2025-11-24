import { useState } from 'react';

type Player = 'X' | 'O' | null;

const calculateWinner = (squares: Player[]): { winner: Player; line: number[] | null } => {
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

  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return { winner: null, line: null };
};

export default function TicTacToe() {
  const [squares, setSquares] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [stats, setStats] = useState({ x: 0, o: 0, draws: 0 });

  const { winner, line } = calculateWinner(squares);
  const isBoardFull = squares.every((square) => square !== null);

  const handleClick = (index: number) => {
    if (squares[index] || winner) return;

    const newSquares = [...squares];
    newSquares[index] = isXNext ? 'X' : 'O';
    setSquares(newSquares);
    setIsXNext(!isXNext);

    const result = calculateWinner(newSquares);
    if (result.winner === 'X') {
      setStats((prev) => ({ ...prev, x: prev.x + 1 }));
    } else if (result.winner === 'O') {
      setStats((prev) => ({ ...prev, o: prev.o + 1 }));
    } else if (newSquares.every((s) => s !== null)) {
      setStats((prev) => ({ ...prev, draws: prev.draws + 1 }));
    }
  };

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setIsXNext(true);
  };

  const resetAll = () => {
    resetGame();
    setStats({ x: 0, o: 0, draws: 0 });
  };

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
          <div>
            <p>Player X</p>
            <p className="score">{stats.x}</p>
          </div>
          <div>
            <p>Draws</p>
            <p className="score">{stats.draws}</p>
          </div>
          <div>
            <p>Player O</p>
            <p className="score">{stats.o}</p>
          </div>
        </div>
      </div>

      <div
        className="game-status"
        style={{ color: winner ? '#fff' : '#666' }}
      >
        {winner
          ? `Player ${winner} Wins`
          : isBoardFull
          ? "It's a Draw"
          : `Player ${isXNext ? 'X' : 'O'}'s Turn`}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 100px)',
          gap: '4px',
          margin: '0 auto',
          width: 'fit-content',
          padding: '4px',
          background: '#1a1a1a',
        }}
      >
        {squares.map((square, index) => {
          const isWinningSquare = line?.includes(index);
          return (
            <button
              key={index}
              onClick={() => handleClick(index)}
              style={{
                width: '100px',
                height: '100px',
                fontSize: '2.5rem',
                fontWeight: '200',
                backgroundColor: isWinningSquare ? '#222' : '#0a0a0a',
                color: square === 'X' ? '#fff' : '#666',
                border: 'none',
                cursor: square || winner ? 'default' : 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
              }}
              disabled={!!square || !!winner}
              onMouseEnter={(e) => {
                if (!square && !winner) {
                  e.currentTarget.style.backgroundColor = '#111';
                }
              }}
              onMouseLeave={(e) => {
                if (!square && !winner) {
                  e.currentTarget.style.backgroundColor = '#0a0a0a';
                }
              }}
            >
              {square}
              {isWinningSquare && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '4px',
                    border: '1px solid #fff',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
        {(winner || isBoardFull) && (
          <button onClick={resetGame} className="game-button">
            Play Again
          </button>
        )}
        <button onClick={resetAll} className="game-button secondary">
          Reset Stats
        </button>
      </div>
    </div>
  );
}
