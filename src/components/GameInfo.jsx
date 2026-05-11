import React from 'react';

const GameInfo = ({ gameState }) => {
  return (
    <div className="game-info">
      <div className="player-info">
        <h3>Player 1</h3>
        <div className="pawns-info">
          <span className="pawn-count p1">{gameState.p1Pawns.length}</span>
          <span className="pawns-in-goal">{gameState.p1Pawns.filter(p => p.goal).length}</span>
        </div>
      </div>

      <div className="game-status">
        <h3>Game Status</h3>
        <div className="status-info">
          <p>Current Turn: Player {gameState.playerTurn}</p>
          <p>Roll: {gameState.roll || '—'}</p>
          {gameState.isGameOver && (
            <p className="game-over">Game Over! Player {gameState.winner} wins!</p>
          )}
        </div>
      </div>

      <div className="player-info">
        <h3>Player 2</h3>
        <div className="pawns-info">
          <span className="pawn-count p2">{gameState.p2Pawns.length}</span>
          <span className="pawns-in-goal">{gameState.p2Pawns.filter(p => p.goal).length}</span>
        </div>
      </div>
    </div>
  );
};

export default GameInfo;
