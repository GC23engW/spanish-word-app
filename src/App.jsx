import { useMemo, useState } from "react";
import { words } from "../words";
import Game from "./Game";
import "./App.css";

const LEVEL_SIZE = 10;

function getLevelWords(levelIndex) {
  const totalLevels = Math.ceil(words.length / LEVEL_SIZE);
  const safeLevelIndex = totalLevels ? levelIndex % totalLevels : 0;
  const start = safeLevelIndex * LEVEL_SIZE;
  return words.slice(start, start + LEVEL_SIZE);
}

function getSpanish(word) {
  return word.word ?? word.es;
}

function getChinese(word) {
  return word.meaning ?? word.zh;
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

function App() {
  const [mode, setMode] = useState("start");
  const [studyIndex, setStudyIndex] = useState(0);
  const [studyPosition, setStudyPosition] = useState(0);
  const [gameWords, setGameWords] = useState(() => getLevelWords(0));
  const [wrongWords, setWrongWords] = useState([]);

  const totalLevels = Math.ceil(words.length / LEVEL_SIZE);
  const currentLevelWords = useMemo(
    () => getLevelWords(studyIndex),
    [studyIndex]
  );
  const currentWord = currentLevelWords[studyPosition];
  const isLastStudyWord = studyPosition >= currentLevelWords.length - 1;

  function startStudy() {
    setMode("study");
  }

  function startGame() {
    setGameWords(currentLevelWords);
    setMode("game");
  }

  function goToNextLevel() {
    const nextStudyIndex = totalLevels ? (studyIndex + 1) % totalLevels : 0;
    const nextWords = getLevelWords(nextStudyIndex);

    setStudyIndex(nextStudyIndex);
    setStudyPosition(0);
    setGameWords(nextWords);
    setMode("study");
  }

  function finishCurrentStudyLevel() {
    const shouldReview = window.confirm(
      "所有单词已完成学习，是否进入复习？"
    );

    if (shouldReview) {
      setGameWords(currentLevelWords);
      setMode("game");
      return;
    }

    goToNextLevel();
  }

  function moveToNextStudyWord() {
    if (isLastStudyWord) {
      finishCurrentStudyLevel();
      return;
    }

    setStudyPosition((position) => position + 1);
  }

  function handleKnown() {
    moveToNextStudyWord();
  }

  function handleUnknown() {
    if (currentWord) {
      setWrongWords((current) => mergeWrongWords(current, [currentWord]));
    }

    moveToNextStudyWord();
  }

  function handleGameComplete(gameWrongWords) {
    setWrongWords((current) => mergeWrongWords(current, gameWrongWords));
  }

  return (
    <div className="app">
      {mode === "start" && (
        <section className="start-screen" aria-label="开始界面">
          <button onClick={startStudy}>开始学习</button>
          <button onClick={startGame}>进入翻牌复习</button>
        </section>
      )}

      {mode === "study" && (
        <section className="study-panel" aria-label="单词学习">
          <h1>Study</h1>

          <p className="progress">
            第 {studyIndex + 1} / {totalLevels} 关，当前{" "}
            {studyPosition + 1} / {currentLevelWords.length}
          </p>

          {currentWord && (
            <div className="card">
              <p className="topic">当前单词</p>
              <h2>{getSpanish(currentWord)}</h2>
              <div className="meaning">
                <p>{getChinese(currentWord)}</p>
              </div>
            </div>
          )}

          <div className="buttons">
            <button onClick={handleKnown}>认识</button>
            <button onClick={handleUnknown}>不认识</button>
          </div>

          <p className="wrong-count">错词本：{wrongWords.length}</p>
        </section>
      )}

      {mode === "game" && (
        <Game
          key={gameWords.map((word) => word.id).join("-")}
          gameWords={gameWords}
          onComplete={handleGameComplete}
          onBackStart={() => setMode("start")}
          onNextLevel={goToNextLevel}
        />
      )}
    </div>
  );
}

export default App;
