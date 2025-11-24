import { useState, useEffect } from 'react';

type Card = {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
};

const SYMBOLS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  SYMBOLS.forEach((value, index) => {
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
  const [bestMoves, setBestMoves] = useState<number | null>(null);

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
        }, 400);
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
        }, 800);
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
    if (matchedPairs === SYMBOLS.length) {
      setBestMoves((prev) => (prev === null ? moves : Math.min(prev, moves)));
    }
    setCards(createDeck());
    setFlippedCards([]);
    setMoves(0);
    setMatchedPairs(0);
  };

  const isGameWon = matchedPairs === SYMBOLS.length;

  return (
    <div className="game-container">
      <div className="game-info">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
          <div>
            <p>Moves</p>
            <p className="score">{moves}</p>
          </div>
          <div>
            <p>Pairs</p>
            <p className="score">{matchedPairs}/{SYMBOLS.length}</p>
          </div>
          {bestMoves !== null && (
            <div>
              <p>Best</p>
              <p className="score">{bestMoves}</p>
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 70px)',
          gap: '8px',
          margin: '0 auto',
          width: 'fit-content',
          padding: '8px',
          background: '#0a0a0a',
          border: '1px solid #1a1a1a',
          position: 'relative',
        }}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            style={{
              width: '70px',
              height: '70px',
              perspective: '1000px',
              cursor: card.isFlipped || card.isMatched ? 'default' : 'pointer',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transformStyle: 'preserve-3d',
                transition: 'transform 0.4s ease',
                transform: card.isFlipped || card.isMatched ? 'rotateY(180deg)' : 'rotateY(0)',
              }}
            >
              {/* Back of card */}
              <div
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  backfaceVisibility: 'hidden',
                  backgroundColor: '#111',
                  border: '1px solid #222',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    border: '1px solid #333',
                    transform: 'rotate(45deg)',
                  }}
                />
              </div>

              {/* Front of card */}
              <div
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  backgroundColor: card.isMatched ? '#1a1a1a' : '#fff',
                  color: card.isMatched ? '#444' : '#000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '200',
                  letterSpacing: '1px',
                }}
              >
                {card.value}
              </div>
            </div>
          </div>
        ))}

        {/* Win Overlay */}
        {isGameWon && (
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
            <p
              style={{
                fontSize: '0.8rem',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                color: '#fff',
              }}
            >
              Complete
            </p>
            <p style={{ fontSize: '2rem', fontWeight: '200', color: '#fff' }}>
              {moves} moves
            </p>
          </div>
        )}
      </div>

      <button onClick={resetGame} className="game-button">
        {isGameWon ? 'Play Again' : 'New Game'}
      </button>
    </div>
  );
}
