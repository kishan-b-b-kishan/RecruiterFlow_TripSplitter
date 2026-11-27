import { describe, expect, it } from 'vitest';
import { calculateBalances, formatIndianRupees, splitEqual } from './money';
import { Expense, Member } from '../types';

describe('money logic', () => {
  it('splits ₹100 between three people with extra paisa going in member order', () => {
    expect(splitEqual(10000, ['m1', 'm2', 'm3'])).toEqual({ m1: 3334, m2: 3333, m3: 3333 });
  });

  it('formats Indian rupees', () => {
    expect(formatIndianRupees(100000)).toBe('₹1,000.00');
  });

  it('balances add to zero and payer outside a split is handled', () => {
    const members: Member[] = [
      { id: 'm1', name: 'A' }, { id: 'm2', name: 'B' }, { id: 'm3', name: 'C' },
    ];
    const expenses: Expense[] = [{
      id: 'e1', description: 'Groceries', amount: 10000, paidBy: 'm1',
      date: '2026-01-01', category: 'Food',
      split: { type: 'equal', memberIds: ['m2', 'm3'] },
    }];
    const balances = calculateBalances(members, expenses);
    expect(balances).toEqual({ m1: 10000, m2: -5000, m3: -5000 });
    expect(Object.values(balances).reduce((sum, balance) => sum + balance, 0)).toBe(0);
  });
});
