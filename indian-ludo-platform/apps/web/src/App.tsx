import React, { useState, useEffect } from 'react';
import { SetupFlow } from './screens/SetupFlow.js';
import { GameScreen } from './screens/GameScreen.js';
import { useGameStore } from './store/gameStore.js';
import type { GameConfig } from '@ludo/game-engine';

export default function App() {
  const [config, setConfig] = useState<GameConfig | null>(null);
  const initGame = useGameStore(s => s.initGame);

  const handleStart = (cfg: GameConfig) => {
    initGame(cfg);
    setConfig(cfg);
  };

  const handleHome = () => setConfig(null);

  return config
    ? <GameScreen config={config} onHome={handleHome} />
    : <SetupFlow onStart={handleStart} />;
}
