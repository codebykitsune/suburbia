'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

type Country = 'Japan' | 'USA';

interface Question {
  id: number;
  imagePath: string;
  correctAnswer: Country;
}

const questions: Question[] = [
  { id: 1, imagePath: '/images/jp01.png', correctAnswer: 'Japan' },
  { id: 2, imagePath: '/images/usa02.png', correctAnswer: 'USA' },
  { id: 3, imagePath: '/images/jp02.png', correctAnswer: 'Japan' },
  { id: 4, imagePath: '/images/usa01.png', correctAnswer: 'USA' },
];

export default function SuburbGame() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'result'>('playing');

  // 回答処理
  const handleAnswer = useCallback((answer?: Country) => {
    // 正解判定
    if (answer && answer === questions[currentIndex].correctAnswer) {
      setScore((prev) => prev + 1);
    }

    // 次の問題へ
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(3);
    } else {
      setGameState('result');
    }
  }, [currentIndex]);

  // タイマー管理のEffect
  useEffect(() => {
    if (gameState !== 'playing') return;

    // タイムアップ時の処理
    if (timeLeft <= 0) {
      // 同期的な setState を避けるため、一瞬遅らせて実行する
      const timeout = setTimeout(() => {
        handleAnswer();
      }, 0);
      return () => clearTimeout(timeout);
    }

    // 1秒ごとにカウントダウン
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameState, handleAnswer]);

  const restartGame = () => {
    setCurrentIndex(0);
    setScore(0);
    setTimeLeft(3);
    setGameState('playing');
  };

  // 表示部分（JSX）
  if (gameState === 'result') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 font-sans bg-gray-50">
        <h1 className="text-4xl font-bold">結果発表！</h1>
        <p className="text-2xl font-semibold">スコア: {score} / {questions.length}</p>
        <button onClick={restartGame} className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
          もう一度あそぶ
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-4 max-w-2xl mx-auto font-sans">
      <div className="w-full flex justify-between items-center mb-4">
        <span className="text-lg font-bold bg-gray-100 px-3 py-1 rounded-full">問題: {currentIndex + 1} / {questions.length}</span>
        <span className={`text-2xl font-mono font-bold ${timeLeft <= 1 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
          残り {timeLeft}秒
        </span>
      </div>

      <div className="relative w-full h-[400px] bg-gray-200 rounded-2xl overflow-hidden shadow-xl mb-8 border-4 border-white">
        <Image src={questions[currentIndex].imagePath} alt="Suburb" fill style={{ objectFit: 'cover' }} priority />
      </div>

      <div className="grid grid-cols-2 gap-6 w-full">
        <button onClick={() => handleAnswer('Japan')} className="py-6 bg-blue-600 text-white text-xl font-bold rounded-xl hover:scale-105 transition shadow-lg">日本の郊外 🇯🇵</button>
        <button onClick={() => handleAnswer('USA')} className="py-6 bg-red-600 text-white text-xl font-bold rounded-xl hover:scale-105 transition shadow-lg">アメリカの郊外 🇺🇸</button>
      </div>

      <div className="w-full bg-gray-200 h-3 mt-10 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 1 ? 'bg-red-500' : 'bg-blue-500'}`} 
          style={{ width: `${(timeLeft / 3) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}