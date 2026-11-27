import { Expense, Member } from '../types';

export function parseRupeesToPaise(value: string): number | null {
  if (!value.trim()) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const [rupees, paise = ''] = value.split('.');
  const paisePart = paise.padEnd(2, '0');
  const result = Number(rupees) * 100 + Number(paisePart);
  return Number.isSafeInteger(result) ? result : null;
}

export function formatIndianRupees(paise: number): string {
  const absolute = Math.abs(paise);
  const rupees = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, '0');
  const rupeesText = rupees.toLocaleString('en-IN');
  return `₹${paise < 0 ? '-' : ''}${rupeesText}.${fraction}`;
}

export function splitEqual(amount: number, memberIds: string[]): Record<string, number> {
  const shares: Record<string, number> = {};
  if (memberIds.length === 0) return shares;

  const base = Math.floor(amount / memberIds.length);
  let remainder = amount - base * memberIds.length;
  memberIds.forEach((memberId) => {
    shares[memberId] = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
  });
  return shares;
}

export function calculateBalances(members: Member[], expenses: Expense[]): Record<string, number> {
  const balances: Record<string, number> = {};
  members.forEach((member) => {
    balances[member.id] = 0;
  });

  expenses.forEach((expense) => {
    balances[expense.paidBy] = (balances[expense.paidBy] ?? 0) + expense.amount;
    let shares: Record<string, number>;
    if (expense.split.type === 'equal') {
      shares = splitEqual(expense.amount, expense.split.memberIds);
    } else if (expense.split.type === 'exact') {
      shares = expense.split.shares;
    } else {
      shares = splitPercentage(expense.amount, expense.split.shares);
    }
    Object.entries(shares).forEach(([memberId, share]) => {
      balances[memberId] = (balances[memberId] ?? 0) - share;
    });
  });
  return balances;
}

export function splitPercentage(amount: number, shares: Record<string, number>): Record<string, number> {
  const entries = Object.entries(shares);
  if (entries.length === 0) return {};
  const result: Record<string, number> = {};
  let allocated = 0;
  entries.forEach(([memberId, percent], index) => {
    if (index === entries.length - 1) {
      result[memberId] = amount - allocated;
    } else {
      const share = Math.round((amount * percent * 100) / 10000);
      result[memberId] = share;
      allocated += share;
    }
  });
  return result;
}
