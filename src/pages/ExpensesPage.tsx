import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { deleteExpense } from '../store/tripSlice';
import { Category, Expense, Member } from '../types';
import { calculateBalances, formatIndianRupees } from '../utils/money';

const categories: Array<Category | 'All'> = ['All', 'Food', 'Travel', 'Stay', 'Activities', 'Other'];
function isCategoryFilter(value: string): value is Category | 'All' {
  return categories.some((category) => category === value);
}

export default function ExpensesPage() {
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const members = useAppSelector((state) => state.trip.members);
  const expenses = useAppSelector((state) => state.trip.expenses);
  const dispatch = useAppDispatch();
  const location = useLocation();

  const balances = calculateBalances(members, expenses);
  const filtered = expenses
    .filter((expense) => category === 'All' || expense.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = filtered.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <section className="page">
      {location.state === 'added' && (
        <div className="success-message" role="status">Expense added successfully.</div>
      )}

      <h1>Balances</h1>
      <div className="balance-grid">
        {members.map((member) => (
          <BalanceCard key={member.id} member={member} balance={balances[member.id] ?? 0} />
        ))}
      </div>

      <div className="expenses-header">
        <h1>Expenses</h1>
        <label>
          <span>Category</span>
          <select value={category} onChange={(event) => {
            if (isCategoryFilter(event.target.value)) setCategory(event.target.value);
          }}>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p className="total">Total shown: {formatIndianRupees(total)}</p>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {expenses.length === 0 ? 'No expenses yet.' : `No expenses in ${category}.`}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Description</th><th>Category</th><th>Paid by</th><th>Amount</th><th>Split</th><th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  members={members}
                  confirming={showConfirm === expense.id}
                  onRequestDelete={() => setShowConfirm(expense.id)}
                  onCancel={() => setShowConfirm(null)}
                  onConfirm={() => {
                    dispatch(deleteExpense(expense.id));
                    setShowConfirm(null);
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function BalanceCard({ member, balance }: { member: Member; balance: number }) {
  let text = 'settled up';
  if (balance > 0) text = `gets back ${formatIndianRupees(balance)}`;
  if (balance < 0) text = `owes ${formatIndianRupees(-balance)}`;
  return (
    <article className="balance-card">
      <strong>{member.name}</strong>
      <span>{text}</span>
    </article>
  );
}

function ExpenseRow({ expense, members, confirming, onRequestDelete, onCancel, onConfirm }: {
  expense: Expense;
  members: Member[];
  confirming: boolean;
  onRequestDelete: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const payer = members.find((member) => member.id === expense.paidBy);
  let splitText = '';
  if (expense.split.type === 'equal') splitText = `Equally, ${expense.split.memberIds.length} people`;
  if (expense.split.type === 'exact') splitText = `Exact, ${Object.keys(expense.split.shares).length} people`;
  if (expense.split.type === 'percent') splitText = `Percentages, ${Object.keys(expense.split.shares).length} people`;

  return (
    <tr>
      <td data-label="Date">{expense.date}</td>
      <td data-label="Description">{expense.description}</td>
      <td data-label="Category">{expense.category}</td>
      <td data-label="Paid by">{payer?.name ?? 'Unknown'}</td>
      <td data-label="Amount">{formatIndianRupees(expense.amount)}</td>
      <td data-label="Split">{splitText}</td>
      <td>
        {confirming ? (
          <div className="confirm-actions">
            <span>Delete?</span>
            <button className="danger" type="button" onClick={onConfirm}>Yes</button>
            <button type="button" onClick={onCancel}>No</button>
          </div>
        ) : (
          <button className="delete-button" type="button" onClick={onRequestDelete} aria-label={`Delete ${expense.description}`}>Delete</button>
        )}
      </td>
    </tr>
  );
}
