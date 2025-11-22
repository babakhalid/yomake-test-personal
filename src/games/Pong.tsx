import { useState, useEffect, useRef, useCallback } from 'react';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 10;

type Position = { x: number; y: number };
type Velocity = { dx: number; dy: number };

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState({ player: 0, computer: 0 });

  const gameState = useRef({
    playerPaddle: { x: 20, y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2 },
    computerPaddle: { x: CANVAS_WIDTH - 30, y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2 },
    ball: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
    ballVelocity: { dx: 3, dy: 3 },
  });

  const resetBall = useCallback(() => {
    gameState.current.ball = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 };
    gameState.current.ballVelocity = {
      dx: (Math.random() > 0.5 ? 1 : -1) * 3,
      dy: (Math.random() > 0.5 ? 1 : -1) * 3,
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
      ball.y >= playerPaddle.y &&
      ball.y <= playerPaddle.y + PADDLE_HEIGHT
    ) {
      ballVelocity.dx = Math.abs(ballVelocity.dx);
    }

    // Ball collision with computer paddle
    if (
      ball.x >= computerPaddle.x - BALL_SIZE &&
      ball.y >= computerPaddle.y &&
      ball.y <= computerPaddle.y + PADDLE_HEIGHT
    ) {
      ballVelocity.dx = -Math.abs(ballVelocity.dx);
    }

    // Simple AI for computer paddle
    if (ball.y < computerPaddle.y + PADDLE_HEIGHT / 2) {
      computerPaddle.y -= 2;
    } else if (ball.y > computerPaddle.y + PADDLE_HEIGHT / 2) {
      computerPaddle.y += 2;
    }

    // Keep computer paddle in bounds
    computerPaddle.y = Math.max(0, Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, computerPaddle.y));

    // Score points
    if (ball.x < 0) {
      setScore((prev) => ({ ...prev, computer: prev.computer + 1 }));
      resetBall();
    } else if (ball.x > CANVAS_WIDTH) {
      setScore((prev) => ({ ...prev, player: prev.player + 1 }));
      resetBall();
    }

    // Draw
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center line
    ctx.strokeStyle = 'white';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = 'white';
    ctx.fillRect(playerPaddle.x, playerPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(computerPaddle.x, computerPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
  }, [resetBall]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(interval);
  }, [isPlaying, gameLoop]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current || !isPlaying) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const mouseY = e.clientY - rect.top;
      gameState.current.playerPaddle.y = Math.max(
        0,
        Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, mouseY - PADDLE_HEIGHT / 2)
      );
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isPlaying]);

  const startGame = () => {
    resetBall();
    setIsPlaying(true);
  };

  const resetGame = () => {
    setScore({ player: 0, computer: 0 });
    resetBall();
    setIsPlaying(false);
  };

  return (
    <div className="game-container">
      <h2>Pong</h2>
      <div className="game-info">
        <p>
          Score - You: {score.player} | Computer: {score.computer}
        </p>
        <p>Move your mouse to control the paddle</p>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          border: '2px solid white',
          display: 'block',
          margin: '20px auto',
        }}
      />

      {!isPlaying && (
        <button onClick={startGame} className="game-button">
          Start Game
        </button>
      )}

      {isPlaying && (
        <button onClick={resetGame} className="game-button">
          Reset Game
        </button>
      )}
    </div>
  );
}
