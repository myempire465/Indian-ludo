import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './Controls.css';

const Controls = ({ gameState, onTutorialToggle }) => {
  const [isRolling, setIsRolling] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleRoll = () => {
    setIsRolling(true);
    // Emit roll event to server
    socket.emit('rollDice');
  };

  const handleReset = () => {
    // Emit reset event to server
    socket.emit('resetGame');
  };

  return (
    <motion.div
      className="controls-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="controls-header">
        <h2>Controls</h2>
        <button
          className="tutorial-btn"
          onClick={onTutorialToggle}
        >
          {gameState.isTutorial ? 'Exit Tutorial' : 'Tutorial'}
        </button>
      </div>

      <div className="control-group">
        <motion.button
          className="roll-btn"
          onClick={handleRoll}
          disabled={isRolling || gameState.isGameOver}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isRolling ? 'Rolling...' : 'Roll Cowries'}
        </motion.button>

        <motion.button
          className="reset-btn"
          onClick={handleReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Reset Game
        </motion.button>
      </div>

      <div className="settings-group">
        <label className="sound-toggle">
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={() => setSoundEnabled(!soundEnabled)}
          />
          Sound {soundEnabled ? 'On' : 'Off'}
        </label>
      </div>

      <div className="social-share">
        <h3>Share Game</h3>
        <div className="share-buttons">
          <button className="share-btn facebook">Facebook</button>
          <button className="share-btn twitter">Twitter</button>
          <button className="share-btn whatsapp">WhatsApp</button>
        </div>
      </div>
    </motion.div>
  );
};

export default Controls;
