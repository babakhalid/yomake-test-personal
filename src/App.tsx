import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Cross2Icon } from '@radix-ui/react-icons';
import Snake from './games/Snake';
import TicTacToe from './games/TicTacToe';
import Game2048 from './games/Game2048';
import MemoryCard from './games/MemoryCard';
import Pong from './games/Pong';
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
    description: 'Classic snake game - eat food and grow longer!',
    component: Snake,
  },
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    description: 'Get three in a row to win!',
    component: TicTacToe,
  },
  {
    id: '2048',
    name: '2048',
    description: 'Combine tiles to reach 2048!',
    component: Game2048,
  },
  {
    id: 'memory',
    name: 'Memory Card',
    description: 'Match all the pairs!',
    component: MemoryCard,
  },
  {
    id: 'pong',
    name: 'Pong',
    description: 'Classic arcade game - beat the computer!',
    component: Pong,
  },
];

function App() {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  return (
    <div className="app">
      <header className="header">
        <h1>Vibe Games</h1>
        <p className="subtitle">Play while you wait for your code to be generated</p>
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
                <span className="play-button">Play Now →</span>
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
        <p>Select a game to start playing</p>
      </footer>
    </div>
  );
}

export default App;
