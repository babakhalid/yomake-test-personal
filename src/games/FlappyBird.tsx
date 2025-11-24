import { useState, useEffect, useRef, useCallback } from 'react';

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const BIRD_SIZE = 20;
const PIPE_WIDTH = 50;
const PIPE_GAP = 150;
const GRAVITY = 0.5;
const JUMP_FORCE = -8;
const PIPE_SPEED = 3;

type Pipe = {
  x: number;
  topHeight: number;
  passed: boolean;
};

export default function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const gameState = useRef({
    bird: { y: CANVAS_HEIGHT / 2, velocity: 0 },
    pipes: [] as Pipe[],
    frameCount: 0,
  });

  const jump = useCallback(() => {
    if (!isPlaying || gameOver) return;
    gameState.current.bird.velocity = JUMP_FORCE;
  }, [isPlaying, gameOver]);

  const gameLoop = useCallback(() => {
    const { bird, pipes, frameCount } = gameState.current;

    // Update bird
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;

    // Add new pipes
    if (frameCount % 100 === 0) {
      const topHeight = Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 100) + 50;
      pipes.push({ x: CANVAS_WIDTH, topHeight, passed: false });
    }

    // Update pipes
    pipes.forEach((pipe) => {
      pipe.x -= PIPE_SPEED;

      // Score
      if (!pipe.passed && pipe.x + PIPE_WIDTH < CANVAS_WIDTH / 4) {
        pipe.passed = true;
        setScore((prev) => prev + 1);
      }
    });

    // Remove off-screen pipes
    gameState.current.pipes = pipes.filter((pipe) => pipe.x > -PIPE_WIDTH);

    // Collision detection
    const birdLeft = CANVAS_WIDTH / 4 - BIRD_SIZE / 2;
    const birdRight = CANVAS_WIDTH / 4 + BIRD_SIZE / 2;
    const birdTop = bird.y - BIRD_SIZE / 2;
    const birdBottom = bird.y + BIRD_SIZE / 2;

    // Ground/ceiling collision
    if (birdTop <= 0 || birdBottom >= CANVAS_HEIGHT) {
      setGameOver(true);
      setIsPlaying(false);
      setHighScore((prev) => Math.max(prev, score));
      return;
    }

    // Pipe collision
    for (const pipe of pipes) {
      const pipeLeft = pipe.x;
      const pipeRight = pipe.x + PIPE_WIDTH;

      if (birdRight > pipeLeft && birdLeft < pipeRight) {
        if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
          setGameOver(true);
          setIsPlaying(false);
          setHighScore((prev) => Math.max(prev, score));
          return;
        }
      }
    }

    gameState.current.frameCount++;

    // Draw
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw pipes
    ctx.fillStyle = '#222';
    pipes.forEach((pipe) => {
      // Top pipe
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
      ctx.strokeStyle = '#333';
      ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);

      // Bottom pipe
      const bottomY = pipe.topHeight + PIPE_GAP;
      ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, CANVAS_HEIGHT - bottomY);
      ctx.strokeRect(pipe.x, bottomY, PIPE_WIDTH, CANVAS_HEIGHT - bottomY);
    });

    // Draw bird with glow
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#fff';
    ctx.fillRect(
      CANVAS_WIDTH / 4 - BIRD_SIZE / 2,
      bird.y - BIRD_SIZE / 2,
      BIRD_SIZE,
      BIRD_SIZE
    );
    ctx.shadowBlur = 0;

    // Draw score on canvas
    ctx.fillStyle = '#333';
    ctx.font = '300 48px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(score.toString(), CANVAS_WIDTH / 2, 80);
  }, [score]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const interval = setInterval(gameLoop, 1000 / 60);
    return () => clearInterval(interval);
  }, [isPlaying, gameOver, gameLoop]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };

    const handleClick = () => {
      jump();
    };

    window.addEventListener('keydown', handleKeyPress);
    canvasRef.current?.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      canvasRef.current?.removeEventListener('click', handleClick);
    };
  }, [jump]);

  const startGame = () => {
    gameState.current = {
      bird: { y: CANVAS_HEIGHT / 2, velocity: 0 },
      pipes: [],
      frameCount: 0,
    };
    setScore(0);
    setGameOver(false);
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
            <p>Best</p>
            <p className="score">{highScore}</p>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', margin: '0 auto', width: 'fit-content' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="game-canvas"
          style={{ border: '1px solid #1a1a1a', cursor: 'pointer' }}
        />

        {/* Overlays */}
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
                color: '#666',
              }}
            >
              Game Over
            </p>
            <p style={{ fontSize: '3rem', fontWeight: '200', color: '#fff' }}>
              {score}
            </p>
            {score === highScore && score > 0 && (
              <p style={{ fontSize: '0.7rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#444' }}>
                New Best
              </p>
            )}
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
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
                fontSize: '0.7rem',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                color: '#666',
              }}
            >
              Click or Press Space to Fly
            </p>
          </div>
        )}
      </div>

      <div className="controls-info">
        <span className="control-key"><kbd>Space</kbd> or <kbd>Click</kbd> to Jump</span>
      </div>

      <button onClick={startGame} className="game-button">
        {gameOver ? 'Play Again' : isPlaying ? 'Restart' : 'Start Game'}
      </button>
    </div>
  );
}
