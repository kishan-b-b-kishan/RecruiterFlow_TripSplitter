import { Category, Member, Split } from '../types';
import { parseRupeesToPaise } from './money';

export type ExpenseFormErrors = Partial<Record<
  'description' | 'amount' | 'paidBy' | 'date' | 'category' | 'split',
  string
>>;

export type ExpenseFormValues = {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: Category | '';
  splitType: 'equal' | 'exact' | 'percent';
  memberIds: string[];
  exact: Record<string, string>;
  percent: Record<string, string>;
};

export function validateExpenseForm(values: ExpenseFormValues, members: Member[], today = new Date()): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};
  const description = values.description.trim();
  if (!description) errors.description = 'Description is required';
  else if (description.length > 60) errors.description = 'Description must be at most 60 characters';

  if (!values.amount.trim()) {
    errors.amount = 'Amount is required';
  } else {
    const numeric = Number(values.amount);
    if (numeric < 0) {
      errors.amount = 'Amount must be more than ₹0';
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(values.amount) || numeric === 0) {
      errors.amount = 'Amount must be more than ₹0';
    } else {
      const paise = parseRupeesToPaise(values.amount);
      if (paise === null) errors.amount = 'Amount must have no more than 2 decimals';
      else if (paise > 100000000) errors.amount = 'Amount must be at most ₹10,00,000';
    }
  }

  if (!values.paidBy) errors.paidBy = 'Paid by is required';
  if (!values.date) errors.date = 'Date is required';
  else {
    const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (values.date > todayText) errors.date = 'Date cannot be in the future';
  }
  if (!values.category) errors.category = 'Category is required';

  if (values.splitType === 'equal' && values.memberIds.length === 0) {
    errors.split = 'Select at least one member';
  } else if (values.splitType === 'exact') {
    const amount = parseRupeesToPaise(values.amount);
    if (amount !== null) {
      let total = 0;
      let invalid = false;
      members.forEach((member) => {
        const raw = values.exact[member.id] ?? '';
        if (raw !== '' && (!/^\d+(?:\.\d{1,2})?$/.test(raw) || Number(raw) < 0)) invalid = true;
        if (raw !== '') {
          const paise = parseRupeesToPaise(raw);
          if (paise !== null) total += paise;
        }
      });
      if (invalid) errors.split = 'Exact amounts must be ₹0 or more';
      else {
        const difference = amount - total;
        if (difference > 0) errors.split = `₹${formatAmount(difference)} left to assign`;
        else if (difference < 0) errors.split = `₹${formatAmount(Math.abs(difference))} over assigned`;
      }
    }
  } else if (values.splitType === 'percent') {
    let total = 0;
    let invalid = false;
    members.forEach((member) => {
      const raw = values.percent[member.id] ?? '';
      if (raw !== '' && (!/^\d+(?:\.\d{1,2})?$/.test(raw) || Number(raw) < 0 || Number(raw) > 100)) invalid = true;
      if (raw !== '') total += Number(raw);
    });
    if (invalid) errors.split = 'Percentages must be between 0 and 100';
    else if (Math.round(total * 100) !== 10000) {
      const difference = 100 - total;
      if (difference > 0) errors.split = `${Number(difference.toFixed(2))}% left to assign`;
      else errors.split = `${Number(Math.abs(difference).toFixed(2))}% over assigned`;
    }
  }
  return errors;
}

function formatAmount(paise: number): string {
  return `${Math.floor(paise / 100).toLocaleString('en-IN')}.${String(paise % 100).padStart(2, '0')}`;
}

export function splitFromForm(values: ExpenseFormValues): Split {
  if (values.splitType === 'equal') return { type: 'equal', memberIds: values.memberIds };
  if (values.splitType === 'exact') {
    const shares: Record<string, number> = {};
    Object.entries(values.exact).forEach(([memberId, raw]) => {
      const paise = parseRupeesToPaise(raw);
      if (paise !== null) shares[memberId] = paise;
    });
    return { type: 'exact', shares };
  }
  const shares: Record<string, number> = {};
  Object.entries(values.percent).forEach(([memberId, raw]) => {
    if (raw !== '') shares[memberId] = Number(raw);
  });
  return { type: 'percent', shares };
}
