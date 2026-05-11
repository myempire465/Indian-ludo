import React from 'react';

const Tutorial = () => {
  return (
    <div className="tutorial">
      <div className="tutorial-content">
        <h2>How to Play Chouka Baara</h2>
        
        <div className="tutorial-section">
          <h3>Objective</h3>
          <p>Be the first player to move all your 4 pawns to your goal positions.</p>
        </div>

        <div className="tutorial-section">
          <h3>Game Setup</h3>
          <p>Each player starts with 4 pawns on their home position.</p>
          <p>Player 1 starts from the top, Player 2 from the bottom.</p>
        </div>

        <div className="tutorial-section">
          <h3>Gameplay</h3>
          <ol>
            <li>Click the "Roll Cowries" button to get your move points.</li>
            <li>Click on a highlighted pawn to move it.</li>
            <li>Highlight indicates valid moves based on your roll.</li>
            <li>If you land on an opponent's pawn, it's captured and returns to their home.</li>
          </ol>
        </div>

        <div className="tutorial-section">
          <h3>Special Rules</h3>
          <ul>
            <li>Get bonus turns for rolling 4 or 8.</li>
            <li>Get bonus turns for capturing an opponent's pawn.</li>
            <li>Get bonus turns for reaching a goal position.</li>
            <li>Safe cells (marked with ✓) protect your pawns from capture.</li>
          </ul>
        </div>

        <button className="close-tutorial">Close Tutorial</button>
      </div>
    </div>
  );
};

export default Tutorial;
