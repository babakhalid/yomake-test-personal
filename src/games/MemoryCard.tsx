import { useState, useEffect } from 'react';

type Card = {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
};

const CARD_VALUES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  CARD_VALUES.forEach((value, index) => {
    deck.push({
      id: index * 2,
      value,
      isFlipped: false,
      isMatched: false,
    });
    deck.push({
      id: index * 2 + 1,
      value,
      isFlipped: false,
      isMatched: false,
    });
  });
  return deck.sort(() => Math.random() - 0.5);
};

export default function MemoryCard() {
  const [cards, setCards] = useState<Card[]>(createDeck());
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);

  useEffect(() => {
    if (flippedCards.length === 2) {
      const [first, second] = flippedCards;
      const firstCard = cards.find((c) => c.id === first);
      const secondCard = cards.find((c) => c.id === second);

      if (firstCard && secondCard && firstCard.value === secondCard.value) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.id === first || card.id === second
                ? { ...card, isMatched: true }
                : card
            )
          );
          setMatchedPairs((prev) => prev + 1);
          setFlippedCards([]);
        }, 500);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.id === first || card.id === second
                ? { ...card, isFlipped: false }
                : card
            )
          );
          setFlippedCards([]);
        }, 1000);
      }
    }
  }, [flippedCards, cards]);

  const handleCardClick = (id: number) => {
    if (flippedCards.length === 2) return;

    const card = cards.find((c) => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isFlipped: true } : c))
    );
    setFlippedCards((prev) => [...prev, id]);
    setMoves((prev) => prev + 1);
  };

  const resetGame = () => {
    setCards(createDeck());
    setFlippedCards([]);
    setMoves(0);
    setMatchedPairs(0);
  };

  const isGameWon = matchedPairs === CARD_VALUES.length;

  return (
    <div className="game-container">
      <h2>Memory Card Game</h2>
      <div className="game-info">
        <p>Moves: {moves}</p>
        <p>Pairs Found: {matchedPairs}/{CARD_VALUES.length}</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 80px)',
          gap: '10px',
          margin: '20px auto',
          width: 'fit-content',
        }}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            style={{
              width: '80px',
              height: '80px',
              backgroundColor: card.isFlipped || card.isMatched ? 'white' : '#333',
              color: 'black',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              fontWeight: 'bold',
              border: '2px solid white',
              cursor: card.isFlipped || card.isMatched ? 'default' : 'pointer',
              transition: 'background-color 0.3s',
            }}
          >
            {(card.isFlipped || card.isMatched) && card.value}
          </div>
        ))}
      </div>

      {isGameWon && (
        <div>
          <p style={{ color: 'white', textAlign: 'center' }}>
            You Won in {moves} moves!
          </p>
          <button onClick={resetGame} className="game-button">
            Play Again
          </button>
        </div>
      )}

      {!isGameWon && (
        <button onClick={resetGame} className="game-button">
          Reset Game
        </button>
      )}
    </div>
  );
}
