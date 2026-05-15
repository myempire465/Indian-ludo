import { describe, it, expect } from 'vitest';
import { ShellDice } from '../dice/ShellDice.js';

describe('ShellDice', () => {
  it('0 faces up → value 8, bonus', () => {
    const r = ShellDice.rollDeterministic(0);
    expect(r.value).toBe(8); expect(r.bonusTurn).toBe(true);
  });
  it('4 faces up → value 4, bonus', () => {
    const r = ShellDice.rollDeterministic(4);
    expect(r.value).toBe(4); expect(r.bonusTurn).toBe(true);
  });
  it('1-3 faces up → no bonus', () => {
    [1,2,3].forEach(n => expect(ShellDice.rollDeterministic(n).bonusTurn).toBe(false));
  });
  it('3rd consecutive bonus cancels', () => {
    const b = ShellDice.rollDeterministic(4);
    expect(ShellDice.isTurnCancelled(2, b)).toBe(true);
    expect(ShellDice.isTurnCancelled(1, b)).toBe(false);
  });
  it('random roll always valid', () => {
    for (let i=0;i<200;i++) {
      const r = ShellDice.roll();
      expect([1,2,3,4,8]).toContain(r.value);
    }
  });
});
