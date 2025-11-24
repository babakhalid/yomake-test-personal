import { useState, useEffect, useRef, useCallback } from 'react';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 8;
const PADDLE_HEIGHT = 70;
const BALL_SIZE = 8;
const WINNING_SCORE = 5;

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState({ player: 0, computer: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'player' | 'computer' | null>(null);

  const gameState = useRef({
    playerPaddle: { x: 20, y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2 },
    computerPaddle: { x: CANVAS_WIDTH - 28, y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2 },
    ball: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
    ballVelocity: { dx: 4, dy: 4 },
  });

  const resetBall = useCallback(() => {
    gameState.current.ball = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 };
    gameState.current.ballVelocity = {
      dx: (Math.random() > 0.5 ? 1 : -1) * 4,
      dy: (Math.random() > 0.5 ? 1 : -1) * 4,
    };
  }, []);

  const gameLoop = useCallback(() => {
    const { playerPaddle, computerPaddle, ball, ballVelocity } = gameState.current;

    // Move ball
    ball.x += ballVelocity.dx;
    ball.y += ballVelocity.dy;

    // Ball collision with top and bottom
    if (ball.y <= 0 || ball.y >= CANVAS_HEIGHT - BALL_SIZE) {
      ballVelocity.dy = -ballVelocity.dy;
    }

    // Ball collision with player paddle
    if (
      ball.x <= playerPaddle.x + PADDLE_WIDTH &&
      ball.x >= playerPaddle.x &&
      ball.y >= playerPaddle.y &&
      ball.y <= playerPaddle.y + PADDLE_HEIGHT
    ) {
      ballVelocity.dx = Math.abs(ballVelocity.dx) * 1.05;
      const hitPos = (ball.y - playerPaddle.y) / PADDLE_HEIGHT;
      ballVelocity.dy = (hitPos - 0.5) * 8;
    }

    // Ball collision with computer paddle
    if (
      ball.x >= computerPaddle.x - BALL_SIZE &&
      ball.x <= computerPaddle.x + PADDLE_WIDTH &&
      ball.y >= computerPaddle.y &&
      ball.y <= computerPaddle.y + PADDLE_HEIGHT
    ) {
      ballVelocity.dx = -Math.abs(ballVelocity.dx) * 1.05;
      const hitPos = (ball.y - computerPaddle.y) / PADDLE_HEIGHT;
      ballVelocity.dy = (hitPos - 0.5) * 8;
    }

    // AI for computer paddle
    const computerCenter = computerPaddle.y + PADDLE_HEIGHT / 2;
    const diff = ball.y - computerCenter;
    if (Math.abs(diff) > 5) {
      computerPaddle.y += diff > 0 ? 3 : -3;
    }

    // Keep computer paddle in bounds
    computerPaddle.y = Math.max(0, Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, computerPaddle.y));

    // Score points
    if (ball.x < 0) {
      setScore((prev) => {
        const newScore = { ...prev, computer: prev.computer + 1 };
        if (newScore.computer >= WINNING_SCORE) {
          setGameOver(true);
          setWinner('computer');
          setIsPlaying(false);
        }
        return newScore;
      });
      resetBall();
    } else if (ball.x > CANVAS_WIDTH) {
      setScore((prev) => {
        const newScore = { ...prev, player: prev.player + 1 };
        if (newScore.player >= WINNING_SCORE) {
          setGameOver(true);
          setWinner('player');
          setIsPlaying(false);
        }
        return newScore;
      });
      resetBall();
    }

    // Draw
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center line
    ctx.strokeStyle = '#1a1a1a';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = '#fff';
    ctx.fillRect(playerPaddle.x, playerPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(computerPaddle.x, computerPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball with glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#fff';
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
    ctx.shadowBlur = 0;
  }, [resetBall]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const interval = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(interval);
  }, [isPlaying, gameLoop, gameOver]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current || !isPlaying || gameOver) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const mouseY = e.clientY - rect.top;
      gameState.current.playerPaddle.y = Math.max(
        0,
        Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, mouseY - PADDLE_HEIGHT / 2)
      );
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isPlaying, gameOver]);

  const startGame = () => {
    resetBall();
    setIsPlaying(true);
  };

  const resetGame = () => {
    setScore({ player: 0, computer: 0 });
    setGameOver(false);
    setWinner(null);
    resetBall();
    gameState.current.playerPaddle.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    gameState.current.computerPaddle.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    setIsPlaying(false);
  };

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem' }}>
          <div>
            <p>You</p>
            <p className="score">{score.player}</p>
          </div>
          <div style={{ alignSelf: 'center', color: '#333', fontSize: '0.7rem', letterSpacing: '2px' }}>
            FIRST TO {WINNING_SCORE}
          </div>
          <div>
            <p>CPU</p>
            <p className="score">{score.computer}</p>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', margin: '0 auto', width: 'fit-content' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="game-canvas"
          style={{ border: '1px solid #1a1a1a' }}
        />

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
              border: '1px solid #1a1a1a',
            }}
          >
            <p
              style={{
                fontSize: '0.8rem',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                color: winner === 'player' ? '#fff' : '#666',
              }}
            >
              {winner === 'player' ? 'You Win' : 'CPU Wins'}
            </p>
            <p style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>
              {score.player} - {score.computer}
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
              border: '1px solid #1a1a1a',
            }}
          >
            <p
              style={{
                fontSize: '0.7rem',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                color: '#666',
              }}
            >
              Move mouse to control paddle
            </p>
          </div>
        )}
      </div>

      <button onClick={gameOver ? resetGame : startGame} className="game-button">
        {gameOver ? 'Play Again' : isPlaying ? 'Playing...' : 'Start Game'}
      </button>
    </div>
  );
}
