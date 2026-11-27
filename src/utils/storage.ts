import sampleJson from '../data/sample-data.json';
import { TripData } from '../types';

const STORAGE_KEY = 'trip-splitter-expenses';

function isTripData(value: unknown): value is TripData {
  if (typeof value !== 'object' || value === null) return false;
  if (!('members' in value) || !('expenses' in value)) return false;
  return Array.isArray(value.members) && Array.isArray(value.expenses)
    && value.members.every((member) => {
      if (typeof member !== 'object' || member === null) return false;
      return 'id' in member && 'name' in member
        && typeof member.id === 'string' && typeof member.name === 'string';
    })
    && value.expenses.every((expense) => {
      if (typeof expense !== 'object' || expense === null) return false;
      return 'id' in expense && 'description' in expense && 'amount' in expense
        && 'paidBy' in expense && 'date' in expense && 'category' in expense && 'split' in expense
        && typeof expense.id === 'string' && typeof expense.description === 'string'
        && typeof expense.amount === 'number' && typeof expense.paidBy === 'string'
        && typeof expense.date === 'string' && typeof expense.category === 'string'
        && isValidSplit(expense.split);
    });
}

function isValidSplit(value: unknown): boolean {
  if (typeof value !== 'object' || value === null || !('type' in value)) return false;
  if (value.type === 'equal') {
    return 'memberIds' in value && Array.isArray(value.memberIds)
      && value.memberIds.every((id) => typeof id === 'string');
  }
  if (value.type === 'exact' || value.type === 'percent') {
    return 'shares' in value && typeof value.shares === 'object' && value.shares !== null;
  }
  return false;
}

const sampleData: unknown = sampleJson;

export function loadTripData(): TripData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return isTripData(sampleData) ? sampleData : { members: [], expenses: [] };
    const parsed: unknown = JSON.parse(saved);
    if (!isTripData(parsed)) return isTripData(sampleData) ? sampleData : { members: [], expenses: [] };
    return parsed;
  } catch {
    return isTripData(sampleData) ? sampleData : { members: [], expenses: [] };
  }
}

export function saveExpenses(expenses: TripData['expenses']): void {
  const data = loadTripData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ members: data.members, expenses }));
}
