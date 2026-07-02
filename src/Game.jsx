import { useMemo, useState } from "react";

const FLIP_BACK_DELAY = 650;

function shuffleCards(cards) {
  return [...cards].sort(() => Math.random() - 0.5);
}

function getSpanish(word) {
  return word.word ?? word.es;
}

function getChinese(word) {
  return word.meaning ?? word.zh;
}

function buildCards(gameWords) {
  return gameWords.flatMap((word) => [
    {
      id: `${word.id}-es`,
      pairId: word.id,
      type: "es",
      label: getSpanish(word),
      word,
    },
    {
      id: `${word.id}-zh`,
      pairId: word.id,
      type: "zh",
      label: getChinese(word),
      word,
    },
  ]);
}

function mergeWrongWords(currentWords, newWords) {
  const merged = [...currentWords];

  newWords.forEach((word) => {
    if (!merged.some((item) => item.id === word.id)) {
      merged.push(word);
    }
  });

  return merged;
}

export default function Game({ gameWords, onComplete, onBackStart, onNextLevel }) {
  const [cards, setCards] = useState(() => shuffleCards(buildCards(gameWords)));
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongGameWords, setWrongGameWords] = useState([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);

  const matchedPairs = matchedIds.length / 2;
  const isComplete = matchedPairs === gameWords.length;

  const cardsById = useMemo(
    () => new Map(cards.map((card) => [card.id, card])),
    [cards]
  );

  function resetGame() {
    setCards(shuffleCards(buildCards(gameWords)));
    setFlippedIds([]);
    setMatchedIds([]);
    setWrongGameWords([]);
    setLocked(false);
    setMoves(0);
  }

  function flipBackLater() {
    window.setTimeout(() => {
      setFlippedIds([]);
      setLocked(false);
    }, FLIP_BACK_DELAY);
  }

  function handleCardClick(card) {
    if (
      locked ||
      flippedIds.includes(card.id) ||
      matchedIds.includes(card.id)
    ) {
      return;
    }

    const nextFlippedIds = [...flippedIds, card.id];
    setFlippedIds(nextFlippedIds);

    if (nextFlippedIds.length !== 2) {
      return;
    }

    setMoves((value) => value + 1);
    setLocked(true);

    const [firstCard, secondCard] = nextFlippedIds.map((id) =>
      cardsById.get(id)
    );
    const samePair = firstCard.pairId === secondCard.pairId;
    const differentType = firstCard.type !== secondCard.type;
    const isMatch = samePair && differentType;

    if (isMatch) {
      window.setTimeout(() => {
        const nextMatchedIds = [...matchedIds, firstCard.id, secondCard.id];

        setMatchedIds(nextMatchedIds);
        setFlippedIds([]);
        setLocked(false);

        if (nextMatchedIds.length / 2 === gameWords.length) {
          onComplete(wrongGameWords);
        }
      }, 220);
      return;
    }

    setWrongGameWords((current) =>
      mergeWrongWords(current, [firstCard.word, secondCard.word])
    );
    flipBackLater();
  }

  return (
    <section className="game-panel" aria-label="西语中文翻牌复习">
      <h1>Game</h1>

      <p className="progress">
        已配对 {matchedPairs} / {gameWords.length}，步数 {moves}，本局错词{" "}
        {wrongGameWords.length}
      </p>

      <div className="game-board">
        {cards.map((card) => {
          const isFlipped = flippedIds.includes(card.id);
          const isMatched = matchedIds.includes(card.id);

          return (
            <button
              className={[
                "game-card",
                isFlipped ? "is-flipped" : "",
                isMatched ? "is-matched" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              key={card.id}
              onClick={() => handleCardClick(card)}
              aria-label={isFlipped || isMatched ? card.label : "未翻开的卡片"}
              aria-pressed={isFlipped}
            >
              <span className="game-card__inner">
                <span className="game-card__face game-card__back">?</span>
                <span className="game-card__face game-card__front">
                  {card.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {isComplete && (
        <p className="progress">复习完成，错误单词已加入错词本。</p>
      )}

      <div className="buttons">
        <button onClick={resetGame}>重新开始</button>
        <button onClick={onBackStart}>返回开始</button>
        {isComplete && <button onClick={onNextLevel}>进入下一关</button>}
      </div>
    </section>
  );
}
