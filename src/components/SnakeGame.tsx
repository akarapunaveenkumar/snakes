import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw, Pause, Trophy } from 'lucide-react';
import { motion } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 90;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [highScore, setHighScore] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [boardSize, setBoardSize] = useState(400);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        // Keep it square, max out at a reasonable size or full width
        setBoardSize(Math.min(width, 600)); 
      }
    };
    
    const observer = new ResizeObserver(updateSize);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    updateSize();
    
    return () => observer.disconnect();
  }, []);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          e.preventDefault();
          setIsPaused((prev) => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE ||
          prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setGameOver(true);
          if (score > highScore) setHighScore(score);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, score, highScore, generateFood]);

  const cellSize = boardSize / GRID_SIZE;

  return (
    <div id="snake-game-widget" className="flex flex-col w-full h-full bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header */}
      <div id="game-header" className="flex justify-between items-end mb-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest">Current Score</span>
          <span id="current-score" className="font-mono text-3xl text-zinc-100 leading-none">{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-3 h-3" /> High Score
          </span>
          <span id="high-score" className="font-mono text-xl text-emerald-400 leading-none">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div 
        id="game-board-container"
        ref={containerRef} 
        className="w-full flex-1 flex items-center justify-center min-h-[300px]"
      >
        <div 
          id="game-board"
          className="relative bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden shadow-inner"
          style={{
            width: boardSize,
            height: boardSize,
          }}
        >
          {/* Grid lines */}
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(var(--color-zinc-800) 1px, transparent 1px), linear-gradient(90deg, var(--color-zinc-800) 1px, transparent 1px)`,
              backgroundSize: `${cellSize}px ${cellSize}px`
            }}
          />

          {/* Food */}
          <motion.div
            id="food-item"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            key={`food-${food.x}-${food.y}`}
            className="absolute bg-emerald-500 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.6)]"
            style={{
              width: cellSize - 2,
              height: cellSize - 2,
              left: food.x * cellSize + 1,
              top: food.y * cellSize + 1,
            }}
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute rounded-sm ${isHead ? 'bg-zinc-100 z-10' : 'bg-emerald-400/80'}`}
                style={{
                  width: cellSize - 1,
                  height: cellSize - 1,
                  left: segment.x * cellSize + 0.5,
                  top: segment.y * cellSize + 0.5,
                }}
              />
            );
          })}

          {/* Overlays */}
          {gameOver && (
            <motion.div 
              id="game-over-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm flex flex-col items-center justify-center z-20"
            >
              <h2 className="font-display text-zinc-100 font-bold text-3xl mb-2 tracking-wide uppercase">System Failure</h2>
              <p className="font-mono text-zinc-400 mb-6 text-sm">Final Score: {score}</p>
              <button
                id="btn-restart-game"
                onClick={resetGame}
                className="flex items-center gap-2 px-6 py-3 bg-zinc-100 text-zinc-900 rounded-full hover:bg-zinc-200 transition-colors font-medium text-sm"
              >
                <RotateCcw className="w-4 h-4" /> Reboot Sequence
              </button>
            </motion.div>
          )}

          {!gameOver && isPaused && (
            <motion.div 
              id="game-paused-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm flex flex-col items-center justify-center z-20"
            >
              <button
                id="btn-start-game"
                onClick={() => setIsPaused(false)}
                className="flex items-center gap-2 px-8 py-4 bg-emerald-500 text-zinc-950 rounded-full hover:bg-emerald-400 transition-colors font-medium shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <Play className="w-5 h-5" /> Initialize
              </button>
              <div className="mt-6 flex flex-col items-center gap-1 opacity-60">
                <p className="font-mono text-xs text-zinc-300">WASD / Arrows to navigate</p>
                <p className="font-mono text-xs text-zinc-300">Spacebar to pause</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile Controls */}
      <div id="mobile-controls" className="mt-6 flex justify-center gap-4 sm:hidden">
        <button 
          id="btn-mobile-pause"
          onClick={() => setIsPaused(!isPaused)}
          className="w-12 h-12 rounded-full bg-zinc-800 text-zinc-100 flex items-center justify-center hover:bg-zinc-700 transition-colors"
        >
          {isPaused ? <Play className="w-5 h-5 ml-1" /> : <Pause className="w-5 h-5" />}
        </button>
        <button 
          id="btn-mobile-restart"
          onClick={resetGame}
          className="w-12 h-12 rounded-full bg-zinc-800 text-zinc-100 flex items-center justify-center hover:bg-zinc-700 transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
