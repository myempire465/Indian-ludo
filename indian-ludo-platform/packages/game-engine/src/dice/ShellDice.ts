import type { RollResult } from '../types.js';

export class ShellDice {
  static roll(): RollResult {
    let facesUp = 0;
    for (let i = 0; i < 4; i++) if (Math.random() < 0.5) facesUp++;
    return ShellDice.rollDeterministic(facesUp);
  }

  static rollDeterministic(facesUp: number): RollResult {
    if (facesUp < 0 || facesUp > 4) throw new RangeError('facesUp must be 0..4');
    const value = facesUp === 0 ? 8 : facesUp;
    return { facesUp, value, bonusTurn: value === 4 || value === 8 };
  }

  static isTurnCancelled(consecutiveBonusRolls: number, roll: RollResult): boolean {
    return roll.bonusTurn && consecutiveBonusRolls + 1 >= 3;
  }
}
