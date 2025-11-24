import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Cross2Icon } from '@radix-ui/react-icons';
import Snake from './games/Snake';
import TicTacToe from './games/TicTacToe';
import Game2048 from './games/Game2048';
import MemoryCard from './games/MemoryCard';
import Pong from './games/Pong';
import Breakout from './games/Breakout';
import Tetris from './games/Tetris';
import Minesweeper from './games/Minesweeper';
import FlappyBird from './games/FlappyBird';
import './App.css';

type Game = {
  id: string;
  name: string;
  description: string;
  component: React.ComponentType;
};

const games: Game[] = [
  {
    id: 'snake',
    name: 'Snake',
    description: 'Navigate and grow your snake',
    component: Snake,
  },
  {
    id: 'tetris',
    name: 'Tetris',
    description: 'Stack blocks, clear lines',
    component: Tetris,
  },
  {
    id: '2048',
    name: '2048',
    description: 'Combine tiles to reach 2048',
    component: Game2048,
  },
  {
    id: 'pong',
    name: 'Pong',
    description: 'Classic paddle arcade game',
    component: Pong,
  },
  {
    id: 'breakout',
    name: 'Breakout',
    description: 'Destroy all the bricks',
    component: Breakout,
  },
  {
    id: 'flappy',
    name: 'Flappy Bird',
    description: 'Fly through the obstacles',
    component: FlappyBird,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    description: 'Clear the minefield safely',
    component: Minesweeper,
  },
  {
    id: 'memory',
    name: 'Memory',
    description: 'Match all the pairs',
    component: MemoryCard,
  },
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    description: 'Get three in a row',
    component: TicTacToe,
  },
];

function App() {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  return (
    <div className="app">
      <header className="header">
        <h1>Vibe Games</h1>
        <p className="subtitle">Classic games, minimal design</p>
      </header>

      <main className="game-grid">
        {games.map((game) => (
          <Dialog.Root
            key={game.id}
            open={selectedGame?.id === game.id}
            onOpenChange={(open) => setSelectedGame(open ? game : null)}
          >
            <Dialog.Trigger asChild>
              <button className="game-card">
                <h2>{game.name}</h2>
                <p>{game.description}</p>
                <span className="play-button">Play</span>
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="dialog-overlay" />
              <Dialog.Content className="dialog-content">
                <div className="dialog-header">
                  <Dialog.Title className="dialog-title">{game.name}</Dialog.Title>
                  <Dialog.Close asChild>
                    <button className="icon-button" aria-label="Close">
                      <Cross2Icon />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="dialog-body">
                  {selectedGame && <selectedGame.component />}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        ))}
      </main>

      <footer className="footer">
        <p>Select a game to begin</p>
      </footer>
    </div>
  );
}

export default App;
