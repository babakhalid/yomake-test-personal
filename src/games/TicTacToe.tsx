import { useState } from 'react';

type Player = 'X' | 'O' | null;

const calculateWinner = (squares: Player[]): Player => {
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
      return squares[a];
    }
  }
  return null;
};

export default function TicTacToe() {
  const [squares, setSquares] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);

  const winner = calculateWinner(squares);
  const isBoardFull = squares.every((square) => square !== null);

  const handleClick = (index: number) => {
    if (squares[index] || winner) return;

    const newSquares = [...squares];
    newSquares[index] = isXNext ? 'X' : 'O';
    setSquares(newSquares);
    setIsXNext(!isXNext);
  };

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setIsXNext(true);
  };

  const getStatus = () => {
    if (winner) return `Winner: ${winner}`;
    if (isBoardFull) return "It's a Draw!";
    return `Next Player: ${isXNext ? 'X' : 'O'}`;
  };

  return (
    <div className="game-container">
      <h2>Tic Tac Toe</h2>
      <div className="game-info">
        <p>{getStatus()}</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 80px)',
          gap: '10px',
          margin: '20px auto',
          width: 'fit-content',
        }}
      >
        {squares.map((square, index) => (
          <button
            key={index}
            onClick={() => handleClick(index)}
            style={{
              width: '80px',
              height: '80px',
              fontSize: '32px',
              fontWeight: 'bold',
              backgroundColor: square ? '#333' : 'black',
              color: 'white',
              border: '2px solid white',
              cursor: square || winner ? 'not-allowed' : 'pointer',
            }}
            disabled={!!square || !!winner}
          >
            {square}
          </button>
        ))}
      </div>

      {(winner || isBoardFull) && (
        <button onClick={resetGame} className="game-button">
          Play Again
        </button>
      )}
    </div>
  );
}
