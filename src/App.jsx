import React, { useState, useEffect } from 'react';
import './App.css';
import Board from './components/Board';
import Controls from './components/Controls';
import GameInfo from './components/GameInfo';
import Tutorial from './components/Tutorial';
import { SocketContext, socket } from './context/socketContext';

function App() {
  const [theme, setTheme] = useState('light');
  const [isTutorial, setIsTutorial] = useState(false);
  const [gameState, setGameState] = useState({
    playerTurn: 1,
    roll: null,
    p1Pawns: [],
    p2Pawns: [],
    isGameOver: false,
    winner: null,
  });

  useEffect(() => {
    // Connect to WebSocket server
    socket.connect();

    // Listen for game updates
    socket.on('gameUpdate', (state) => {
      setGameState(state);
    });

    // Clean up on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleTutorialToggle = () => {
    setIsTutorial(!isTutorial);
  };

  return (
    <SocketContext.Provider value={socket}>
      <div className={`app ${theme}`}>
        <div className="game-container">
          <div className="game-header">
            <h1>Chouka Baara</h1>
            <div className="theme-toggle">
              <label htmlFor="theme-switch">{theme === 'light' ? '☀️' : '🌙'}</label>
              <input
                type="checkbox"
                id="theme-switch"
                checked={theme === 'dark'}
                onChange={handleThemeToggle}
              />
            </div>
          </div>

          <div className="game-content">
            <div className="game-sidebar">
              <GameInfo gameState={gameState} />
              <Controls 
                gameState={gameState} 
                onTutorialToggle={handleTutorialToggle}
              />
            </div>
            <div className="game-main">
              <Board gameState={gameState} />
            </div>
          </div>

          {isTutorial && <Tutorial />}
        </div>
      </div>
    </SocketContext.Provider>
  );
}

export default App;
