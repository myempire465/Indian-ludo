import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import './Board.css';

const Board = ({ gameState }) => {
  const boardRef = useRef(null);

  const renderPawn = (player, index, position) => {
    const variants = {
      initial: { scale: 0.8, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.8, opacity: 0 }
    };

    return (
      <motion.div
        key={`${player}-${index}`}
        className={`pawn ${player === 1 ? 'p1' : 'p2'}`}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{
          left: position.x,
          top: position.y,
          zIndex: 1000 - index
        }}
        onClick={() => handlePawnClick(player, index)}
      >
        {index + 1}
      </motion.div>
    );
  };

  const renderCell = (row, col) => {
    const isSafe = isSafeCell(row, col);
    const variants = {
      hover: { scale: 1.05 }
    };

    return (
      <motion.div
        key={`${row}-${col}`}
        className={`cell ${isSafe ? 'safe' : ''}`}
        whileHover="hover"
        variants={variants}
        style={{
          gridRow: row + 1,
          gridColumn: col + 1
        }}
      >
        {isSafe && <div className="safe-marker">✓</div>}
      </motion.div>
    );
  };

  return (
    <div className="board-container" ref={boardRef}>
      <div className="board-grid">
        {[...Array(5)].map((_, row) => {
          return [...Array(5)].map((_, col) => renderCell(row, col));
        })}
      </div>
      
      {gameState.p1Pawns.map((pos, idx) => renderPawn(1, idx, pos))}
      {gameState.p2Pawns.map((pos, idx) => renderPawn(2, idx, pos))}
    </div>
  );
};

export default Board;
