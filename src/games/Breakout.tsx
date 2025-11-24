import { useState, useEffect, useRef, useCallback } from 'react';

const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 8;
const BALL_SIZE = 8;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_WIDTH = 54;
const BRICK_HEIGHT = 18;
const BRICK_PADDING = 4;
const BRICK_OFFSET_TOP = 40;
const BRICK_OFFSET_LEFT = 8;

type Brick = {
  x: number;
  y: number;
  visible: boolean;
};

export default function Breakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const gameState = useRef({
    paddle: { x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2 },
    ball: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 50 },
    ballVelocity: { dx: 3, dy: -3 },
    bricks: [] as Brick[],
  });

  const initBricks = useCallback(() => {
    const bricks: Brick[] = [];
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        bricks.push({
          x: BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING),
          y: BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING),
          visible: true,
        });
      }
    }
    return bricks;
  }, []);

  const resetBall = useCallback(() => {
    gameState.current.ball = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 50 };
    gameState.current.ballVelocity = {
      dx: (Math.random() > 0.5 ? 1 : -1) * 3,
      dy: -3,
    };
  }, []);

  const gameLoop = useCallback(() => {
    const { paddle, ball, ballVelocity, bricks } = gameState.current;

    // Move ball
    ball.x += ballVelocity.dx;
    ball.y += ballVelocity.dy;

    // Wall collisions
    if (ball.x <= 0 || ball.x >= CANVAS_WIDTH - BALL_SIZE) {
      ballVelocity.dx = -ballVelocity.dx;
    }
    if (ball.y <= 0) {
      ballVelocity.dy = -ballVelocity.dy;
    }

    // Paddle collision
    if (
      ball.y >= CANVAS_HEIGHT - PADDLE_HEIGHT - 20 - BALL_SIZE &&
      ball.y <= CANVAS_HEIGHT - 20 &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + PADDLE_WIDTH
    ) {
      ballVelocity.dy = -Math.abs(ballVelocity.dy);
      const hitPos = (ball.x - paddle.x) / PADDLE_WIDTH;
      ballVelocity.dx = (hitPos - 0.5) * 8;
    }

    // Ball falls below paddle
    if (ball.y > CANVAS_HEIGHT) {
      setLives((prev) => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameOver(true);
          setIsPlaying(false);
        }
        return newLives;
      });
      resetBall();
    }

    // Brick collisions
    let allDestroyed = true;
    bricks.forEach((brick) => {
      if (brick.visible) {
        allDestroyed = false;
        if (
          ball.x >= brick.x &&
          ball.x <= brick.x + BRICK_WIDTH &&
          ball.y >= brick.y &&
          ball.y <= brick.y + BRICK_HEIGHT
        ) {
          brick.visible = false;
          ballVelocity.dy = -ballVelocity.dy;
          setScore((prev) => prev + 10);
        }
      }
    });

    if (allDestroyed) {
      setWon(true);
      setIsPlaying(false);
    }

    // Draw
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw bricks
    bricks.forEach((brick, index) => {
      if (brick.visible) {
        const row = Math.floor(index / BRICK_COLS);
        const brightness = 30 + row * 15;
        ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
        ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
        ctx.strokeStyle = '#1a1a1a';
        ctx.strokeRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
      }
    });

    // Draw paddle
    ctx.fillStyle = '#fff';
    ctx.fillRect(paddle.x, CANVAS_HEIGHT - PADDLE_HEIGHT - 20, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball with glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#fff';
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
    ctx.shadowBlur = 0;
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
      const mouseX = e.clientX - rect.left;
      gameState.current.paddle.x = Math.max(
        0,
        Math.min(CANVAS_WIDTH - PADDLE_WIDTH, mouseX - PADDLE_WIDTH / 2)
      );
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isPlaying]);

  const startGame = () => {
    gameState.current.bricks = initBricks();
    resetBall();
    setScore(0);
    setLives(3);
    setGameOver(false);
    setWon(false);
    setIsPlaying(true);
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
            <p>Lives</p>
            <p className="score">{lives}</p>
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

        {/* Overlays */}
        {(gameOver || won) && (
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
                color: won ? '#fff' : '#666',
              }}
            >
              {won ? 'Victory' : 'Game Over'}
            </p>
            <p style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>
              {score}
            </p>
          </div>
        )}

        {!isPlaying && !gameOver && !won && (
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

      <button onClick={startGame} className="game-button">
        {gameOver || won ? 'Play Again' : isPlaying ? 'Restart' : 'Start Game'}
      </button>
    </div>
  );
}
