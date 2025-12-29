// Next, React
import { FC, useEffect, useRef, useState } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-start justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  const GRID_W = 12;
  const GRID_H = 18;
  
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [snake, setSnake] = useState<Array<{x: number; y: number}>>([{x: 6, y: 9}]);
  const [food, setFood] = useState<{x: number; y: number; type: 'normal' | 'fork'}>({x: 6, y: 4, type: 'normal'});
  const [direction, setDirection] = useState<'up' | 'down' | 'left' | 'right'>('up');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [particles, setParticles] = useState<Array<{id: number; x: number; y: number}>>([]);
  const [speed, setSpeed] = useState(180);
  
  // MEV Bot state
  const [mevBot, setMevBot] = useState<Array<{x: number; y: number}>>([]);
  const [botSpawnTimer, setBotSpawnTimer] = useState(0);
  const [botActiveTimer, setBotActiveTimer] = useState(0);
  
  // Solana Summer hype state
  const [hypeMeter, setHypeMeter] = useState(0);
  const [summerMode, setSummerMode] = useState(false);
  const [summerTimeLeft, setSummerTimeLeft] = useState(0);
  
  const dirRef = useRef(direction);
  const foodRef = useRef(food);
  const gameOverRef = useRef(false);
  const scoreRef = useRef(0);
  const growCountRef = useRef(0);
  const particleId = useRef(0);
  const mevBotRef = useRef(mevBot);
  const summerModeRef = useRef(false);

  // Sync refs
  useEffect(() => {
    dirRef.current = direction;
  }, [direction]);
  
  useEffect(() => {
    foodRef.current = food;
  }, [food]);
  
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  
  useEffect(() => {
    mevBotRef.current = mevBot;
  }, [mevBot]);
  
  useEffect(() => {
    summerModeRef.current = summerMode;
  }, [summerMode]);

  const spawnFood = (currentSnake: Array<{x: number; y: number}>) => {
    let newX: number, newY: number;
    do {
      newX = Math.floor(Math.random() * GRID_W);
      newY = Math.floor(Math.random() * GRID_H);
    } while (currentSnake.some(s => s.x === newX && s.y === newY));
    
    const type = Math.random() < 0.12 ? 'fork' : 'normal';
    return { x: newX, y: newY, type: type as 'normal' | 'fork' };
  };

  const addParticles = (x: number, y: number) => {
    const newParticles = [];
    for (let i = 0; i < 6; i++) {
      particleId.current++;
      newParticles.push({ id: particleId.current, x, y });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 400);
  };
  
  // Vibration helper (for mobile haptic feedback)
  const vibrate = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };
  
  const spawnMevBot = (currentSnake: Array<{x: number; y: number}>, currentFood: {x: number; y: number}) => {
    let botX: number, botY: number;
    do {
      botX = Math.floor(Math.random() * GRID_W);
      botY = Math.floor(Math.random() * GRID_H);
    } while (
      currentSnake.some(s => s.x === botX && s.y === botY) ||
      (botX === currentFood.x && botY === currentFood.y)
    );
    const botArray = [{ x: botX, y: botY }];
    setMevBot(botArray);
    mevBotRef.current = botArray;
    setBotActiveTimer(0);
  };

  const startGame = () => {
    const initialSnake = [{x: 6, y: 9}];
    const initialFood = spawnFood(initialSnake);
    setSnake(initialSnake);
    snakeRef.current = initialSnake;
    setFood(initialFood);
    foodRef.current = initialFood;
    setDirection('up');
    dirRef.current = 'up';
    setScore(0);
    scoreRef.current = 0;
    growCountRef.current = 0;
    setSpeed(180);
    setParticles([]);
    setMevBot([]);
    mevBotRef.current = [];
    setBotSpawnTimer(0);
    setBotActiveTimer(0);
    setHypeMeter(0);
    setSummerMode(false);
    summerModeRef.current = false;
    setSummerTimeLeft(0);
    setGameState('playing');
    gameOverRef.current = false;
  };

  // Track if we need to grow
  const snakeRef = useRef(snake);
  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);
  
  // MEV Bot spawn timer (every 12 seconds)
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const timer = setInterval(() => {
      setBotSpawnTimer(prev => {
        const newTime = prev + 1;
        if (newTime >= 12 && mevBotRef.current.length === 0) {
          spawnMevBot(snakeRef.current, foodRef.current);
          return 0;
        }
        return newTime;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameState]);
  
  // MEV Bot active timer (disappears after 5 seconds)
  useEffect(() => {
    if (gameState !== 'playing' || mevBot.length === 0) return;
    
    const timer = setInterval(() => {
      setBotActiveTimer(prev => {
        const newTime = prev + 1;
        if (newTime >= 5) {
          setMevBot([]);
          mevBotRef.current = [];
          setBotSpawnTimer(0);
          return 0;
        }
        return newTime;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameState, mevBot.length]);
  
  // Solana Summer timer countdown
  useEffect(() => {
    if (!summerMode || gameState !== 'playing') return;
    
    const timer = setInterval(() => {
      setSummerTimeLeft(prev => {
        if (prev <= 1) {
          setSummerMode(false);
          summerModeRef.current = false;
          setHypeMeter(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [summerMode, gameState]);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      if (gameOverRef.current) return;

      const prev = snakeRef.current;
      const head = prev[0];
      const dir = dirRef.current;
      let newHead = { ...head };
      
      if (dir === 'up') newHead.y -= 1;
      if (dir === 'down') newHead.y += 1;
      if (dir === 'left') newHead.x -= 1;
      if (dir === 'right') newHead.x += 1;

      // Wall collision
      if (newHead.x < 0 || newHead.x >= GRID_W || newHead.y < 0 || newHead.y >= GRID_H) {
        gameOverRef.current = true;
        vibrate([200, 100, 200]); // Triple buzz for game over
        setGameState('gameover');
        setHighScore(h => Math.max(h, scoreRef.current));
        return;
      }
      
      // Self collision (unless in Solana Summer mode)
      if (!summerModeRef.current && prev.some(s => s.x === newHead.x && s.y === newHead.y)) {
        gameOverRef.current = true;
        vibrate([200, 100, 200]); // Triple buzz for game over
        setGameState('gameover');
        setHighScore(h => Math.max(h, scoreRef.current));
        return;
      }

      // Check collision with MEV Bot (Head-to-Head only)
      const currentBot = mevBotRef.current;
      if (currentBot.length > 0) {
        const botHead = currentBot[0];
        if (botHead.x === newHead.x && botHead.y === newHead.y) {
          // Player's head hit bot's head - Slashing Bonus!
          vibrate([100, 50, 100, 50, 150]); // Victory pattern
          addParticles(newHead.x, newHead.y);
          const slashBonus = 100;
          scoreRef.current += slashBonus;
          setScore(scoreRef.current);
          setMevBot([]);
          mevBotRef.current = [];
          setBotSpawnTimer(0);
          setBotActiveTimer(0);
        }
      }

      // Eating Food logic
      const currentFood = foodRef.current;
      let newSnake: Array<{x: number; y: number}>;
      
      if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
        // TRIGGER GROWTH: Add head, but DO NOT remove the tail
        newSnake = [newHead, ...prev]; 
        
        // Add "Juice"
        addParticles(newHead.x, newHead.y);
        const multiplier = summerModeRef.current ? 5 : 1;
        const pts = (currentFood.type === 'fork' ? 25 : 10) * multiplier;
        scoreRef.current += pts;
        setScore(scoreRef.current);
        
        // Increase hype meter
        setHypeMeter(h => {
          const newHype = Math.min(100, h + 10);
          if (newHype >= 100 && !summerModeRef.current) {
            setSummerMode(true);
            summerModeRef.current = true;
            setSummerTimeLeft(5);
            vibrate([100, 100, 100, 100, 200]); // Celebratory pattern for summer mode
            return 0;
          }
          return newHype;
        });

        const nextFood = spawnFood(newSnake);
        foodRef.current = nextFood;
        setFood(nextFood);
      } else {
        // REGULAR MOVE: Add head, remove tail
        newSnake = [newHead, ...prev.slice(0, -1)];
      }
      
      // Move MEV Bot toward food
      if (currentBot.length > 0) {
        const botHead = currentBot[0];
        let newBotX = botHead.x;
        let newBotY = botHead.y;
        
        // Simple AI: move one step toward food
        if (Math.abs(currentFood.x - botHead.x) > Math.abs(currentFood.y - botHead.y)) {
          if (currentFood.x > botHead.x) newBotX++;
          else if (currentFood.x < botHead.x) newBotX--;
        } else {
          if (currentFood.y > botHead.y) newBotY++;
          else if (currentFood.y < botHead.y) newBotY--;
        }
        
        // Check if bot reached food
        if (newBotX === currentFood.x && newBotY === currentFood.y) {
          // Bot ate the food! Bot grows, player loses length
          const newBotHead = { x: newBotX, y: newBotY };
          const grownBot = [newBotHead, ...currentBot];
          setMevBot(grownBot);
          mevBotRef.current = grownBot;
          
          const shortenedSnake = newSnake.length > 1 ? newSnake.slice(0, -1) : newSnake;
          newSnake = shortenedSnake;
          
          const nextFood = spawnFood(newSnake);
          foodRef.current = nextFood;
          setFood(nextFood);
        } else if (
          newBotX >= 0 && newBotX < GRID_W && 
          newBotY >= 0 && newBotY < GRID_H &&
          !newSnake.some(s => s.x === newBotX && s.y === newBotY)
        ) {
          // Normal move: add head, remove tail
          const newBotHead = { x: newBotX, y: newBotY };
          const movedBot = [newBotHead, ...currentBot.slice(0, -1)];
          setMevBot(movedBot);
          mevBotRef.current = movedBot;
        }
      }

      snakeRef.current = newSnake;
      setSnake(newSnake);
    }, speed);

    return () => clearInterval(interval);
  }, [gameState, speed]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      const dir = dirRef.current;
      
      switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup':
          if (dir !== 'down') setDirection('up');
          break;
        case 's': case 'arrowdown':
          if (dir !== 'up') setDirection('down');
          break;
        case 'a': case 'arrowleft':
          if (dir !== 'right') setDirection('left');
          break;
        case 'd': case 'arrowright':
          if (dir !== 'left') setDirection('right');
          break;
      }
    };
    
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState]);

  const handleDirection = (newDir: 'up' | 'down' | 'left' | 'right') => {
    if (gameState !== 'playing') return;
    const dir = dirRef.current;
    if (newDir === 'up' && dir !== 'down') setDirection('up');
    if (newDir === 'down' && dir !== 'up') setDirection('down');
    if (newDir === 'left' && dir !== 'right') setDirection('left');
    if (newDir === 'right' && dir !== 'left') setDirection('right');
  };

  // ═══════════════════════════════════════
  // START SCREEN
  // ═══════════════════════════════════════
  if (gameState === 'start') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-start overflow-hidden rounded-xl bg-gradient-to-b from-gray-900 via-slate-900 to-gray-950 p-4 pt-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.1)_1px,transparent_1px)] bg-[size:8%_5.5%]" />
        </div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-3 text-4xl">🐍</div>
          <h1 className="mb-1 bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-3xl font-black text-transparent">
            LEDGER
          </h1>
          <h2 className="mb-5 text-xl font-bold text-purple-300">SERPENT</h2>
          
          {highScore > 0 && (
            <div className="mb-5 text-sm text-yellow-400">
              👑 Best: {highScore}
            </div>
          )}
          
          <button
            onClick={startGame}
            className="rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-8 py-3 text-base font-bold text-white shadow-lg active:scale-95 transition-transform"
          >
            ▶ PLAY
          </button>
          
          <div className="mt-5 text-xs text-slate-500">
            Collect blocks • Avoid walls & tail
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════
  // GAME OVER SCREEN
  // ═══════════════════════════════════════
  if (gameState === 'gameover') {
    const isNewBest = score >= highScore && score > 0;
    
    return (
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl bg-gradient-to-b from-gray-900 via-red-950/30 to-gray-950">
        {/* Game Over Content - centered vertically and takes up space */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-6">
          <div className="flex flex-col items-center text-center max-w-sm w-full">
            <div className="mb-3 text-4xl sm:text-5xl">💀</div>
            <h2 className="mb-3 text-2xl sm:text-3xl font-black text-red-400">GAME OVER</h2>
            
            <div className={`h-6 sm:h-7 mb-3 text-sm sm:text-base font-bold text-yellow-400 ${isNewBest ? 'animate-pulse' : 'opacity-0'}`}>
              ⭐ NEW RECORD! ⭐
            </div>
            
            <div className="mb-4 sm:mb-5 rounded-xl bg-black/40 px-8 sm:px-10 py-4 sm:py-5">
              <div className="text-xs sm:text-sm uppercase tracking-wide text-slate-500">Score</div>
              <div className="text-4xl sm:text-5xl font-black text-white">{score}</div>
            </div>
            
            <div className="mb-5 sm:mb-6 text-sm sm:text-base text-slate-400">
              Length: {snake.length} • Best: {highScore}
            </div>
            
            <button
              onClick={startGame}
              className="rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-8 sm:px-10 py-3 sm:py-4 text-base sm:text-lg font-bold text-white shadow-lg active:scale-95 transition-transform"
            >
              ▶ RETRY
            </button>
          </div>
        </div>
        
        {/* Bottom spacer to match controls bar height */}
        <div className="flex-shrink-0 h-[76px] sm:h-20" />
      </div>
    );
  }

  // ═══════════════════════════════════════
  // PLAYING STATE
  // ═══════════════════════════════════════
  return (
    <div className={`relative flex h-full w-full flex-col overflow-hidden rounded-xl transition-all duration-500 ${
      summerMode 
        ? 'bg-gradient-to-b from-pink-600 via-purple-600 to-pink-700 animate-pulse' 
        : 'bg-gradient-to-b from-slate-900 to-gray-950'
    }`}>
      {/* Game Grid - takes up most of the space */}
      <div className="relative flex-1 min-h-0 p-2">
        <div 
          className="relative w-full h-full bg-gray-950/80 rounded-xl overflow-hidden border border-slate-700/50 shadow-[inset_0_2px_20px_rgba(0,0,0,0.5)]"
        >
          {/* Grid lines */}
          <div 
            className="absolute inset-0 bg-[linear-gradient(rgba(100,116,139,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(100,116,139,0.08)_1px,transparent_1px)]" 
            style={{ backgroundSize: `${100/GRID_W}% ${100/GRID_H}%` }} 
          />
          
          {/* Food */}
          <div
            className={`absolute rounded-sm ${
              food.type === 'fork' 
                ? 'bg-gradient-to-br from-purple-400 to-pink-500 shadow-[0_0_12px_rgba(168,85,247,0.8)]' 
                : 'bg-gradient-to-br from-green-400 to-emerald-500 shadow-[0_0_10px_rgba(34,197,94,0.7)]'
            }`}
            style={{
              left: `${(food.x / GRID_W) * 100}%`,
              top: `${(food.y / GRID_H) * 100}%`,
              width: `${100 / GRID_W}%`,
              height: `${100 / GRID_H}%`,
              padding: '2px'
            }}
          />
          
          {/* MEV Bot */}
          {mevBot.map((segment, i) => {
            const isBotHead = i === 0;
            return (
              <div
                key={`bot-${segment.x}-${segment.y}-${i}`}
                className={`absolute rounded-sm transition-all duration-150 ${
                  isBotHead 
                    ? 'bg-gradient-to-br from-red-500 to-orange-600 shadow-[0_0_15px_rgba(239,68,68,0.9)] animate-pulse z-20' 
                    : 'bg-gradient-to-br from-red-600 to-orange-700 z-10'
                }`}
                style={{
                  left: `${(segment.x / GRID_W) * 100}%`,
                  top: `${(segment.y / GRID_H) * 100}%`,
                  width: `${100 / GRID_W}%`,
                  height: `${100 / GRID_H}%`,
                  transform: `scale(${isBotHead ? 1.1 : 1 - (i / mevBot.length) * 0.3})`,
                  opacity: isBotHead ? 1 : 0.85 - (i / mevBot.length) * 0.4,
                  padding: '2px'
                }}
              >
                {isBotHead && (
                  <div className="flex h-full w-full items-center justify-center text-[8px]">⚡</div>
                )}
              </div>
            );
          })}
          
          {/* Snake */}
        {snake.map((segment, i) => {
  const isHead = i === 0;
  return (
    <div
      key={`${segment.x}-${segment.y}-${i}`}
      className={`absolute rounded-sm transition-all duration-150 ${
        isHead 
          ? 'bg-gradient-to-br from-cyan-400 to-blue-500 z-20 shadow-[0_0_15px_rgba(34,211,238,0.9)]' 
          : 'bg-gradient-to-br from-blue-600 to-purple-600 z-10'
      }`}
      style={{
        left: `${(segment.x / GRID_W) * 100}%`,
        top: `${(segment.y / GRID_H) * 100}%`,
        width: `${100 / GRID_W}%`,
        height: `${100 / GRID_H}%`,
        // EXTRAORDINARY TOUCH: Tail gets smaller and more transparent
        transform: `scale(${isHead ? 1.1 : 1 - (i / snake.length) * 0.4})`,
        opacity: isHead ? 1 : 0.8 - (i / snake.length) * 0.5,
        padding: '1.5px'
      }}
    >
      {isHead && (
        <div className="flex h-full w-full items-center justify-center animate-pulse">
          <div className="w-1 h-1 bg-white rounded-full shadow-[0_0_5px_white]" />
        </div>
      )}
    </div>
  );
})}
          
          {/* Particles */}
          {particles.map(p => (
            <div
              key={p.id}
              className="absolute rounded-full bg-yellow-300 animate-ping"
              style={{
                left: `${((p.x + 0.5) / GRID_W) * 100}%`,
                top: `${((p.y + 0.5) / GRID_H) * 100}%`,
                width: '6px',
                height: '6px',
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Hype Meter */}
      <div className="flex-shrink-0 px-3 pt-2">
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-slate-400">Hype</span>
          <div className="flex-1 h-2 bg-black/40 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                hypeMeter >= 100 
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500' 
                  : 'bg-gradient-to-r from-blue-500 to-cyan-500'
              }`}
              style={{ width: `${hypeMeter}%` }}
            />
          </div>
          {summerMode && (
            <span className="text-[11px] font-bold text-pink-300 animate-pulse">
              SUMMER! {summerTimeLeft}s
            </span>
          )}
        </div>
      </div>
      
      {/* Controls Bar - Score on left, D-Pad center, Length on right */}
      <div className="flex-shrink-0 bg-gradient-to-t from-black/90 to-black/60 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          {/* Score - Left side */}
          <div className="flex flex-col items-center min-w-[50px]">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Score</span>
            <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">{score}</span>
          </div>
          
          {/* D-Pad - Center */}
          <div className="grid grid-cols-3 gap-2" style={{ width: '140px' }}>
            <div />
            <button
              onClick={() => handleDirection('up')}
              onTouchStart={(e) => { e.preventDefault(); handleDirection('up'); }}
              className={`flex h-12 items-center justify-center rounded-xl bg-slate-700/90 text-xl text-white active:bg-cyan-500 active:scale-95 transition-all touch-none select-none ${direction === 'up' ? 'bg-cyan-600 shadow-[0_0_12px_rgba(34,211,238,0.6)]' : ''}`}
            >
              ▲
            </button>
            <div />
            <button
              onClick={() => handleDirection('left')}
              onTouchStart={(e) => { e.preventDefault(); handleDirection('left'); }}
              className={`flex h-12 items-center justify-center rounded-xl bg-slate-700/90 text-xl text-white active:bg-cyan-500 active:scale-95 transition-all touch-none select-none ${direction === 'left' ? 'bg-cyan-600 shadow-[0_0_12px_rgba(34,211,238,0.6)]' : ''}`}
            >
              ◀
            </button>
            <div className="flex h-12 items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-slate-600/50" />
            </div>
            <button
              onClick={() => handleDirection('right')}
              onTouchStart={(e) => { e.preventDefault(); handleDirection('right'); }}
              className={`flex h-12 items-center justify-center rounded-xl bg-slate-700/90 text-xl text-white active:bg-cyan-500 active:scale-95 transition-all touch-none select-none ${direction === 'right' ? 'bg-cyan-600 shadow-[0_0_12px_rgba(34,211,238,0.6)]' : ''}`}
            >
              ▶
            </button>
            <div />
            <button
              onClick={() => handleDirection('down')}
              onTouchStart={(e) => { e.preventDefault(); handleDirection('down'); }}
              className={`flex h-12 items-center justify-center rounded-xl bg-slate-700/90 text-xl text-white active:bg-cyan-500 active:scale-95 transition-all touch-none select-none ${direction === 'down' ? 'bg-cyan-600 shadow-[0_0_12px_rgba(34,211,238,0.6)]' : ''}`}
            >
              ▼
            </button>
            <div />
          </div>
          
          {/* Length - Right side */}
          <div className="flex flex-col items-center min-w-[50px]">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Length</span>
            <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">{snake.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

