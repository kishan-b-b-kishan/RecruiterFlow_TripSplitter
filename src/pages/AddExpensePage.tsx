import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addExpense } from '../store/tripSlice';
import { Category, Expense } from '../types';
import { parseRupeesToPaise } from '../utils/money';
import {
  ExpenseFormErrors,
  ExpenseFormValues,
  splitFromForm,
  validateExpenseForm,
} from '../utils/validation';

const categories: Category[] = ['Food', 'Travel', 'Stay', 'Activities', 'Other'];
function isCategory(value: string): value is Category {
  return categories.some((category) => category === value);
}

export default function AddExpensePage() {
  const members = useAppSelector((state) => state.trip.members);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [values, setValues] = useState<ExpenseFormValues>({
    description: '',
    amount: '',
    paidBy: '',
    date: '',
    category: '',
    splitType: 'equal',
    memberIds: [],
    exact: {},
    percent: {},
  });

  function update<Value extends keyof ExpenseFormValues>(key: Value, value: ExpenseFormValues[Value]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateExpenseForm(values, members);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const amount = parseRupeesToPaise(values.amount);
    if (amount === null || values.category === '') return;
    const id = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `expense-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const expense: Expense = {
      id,
      description: values.description.trim(),
      amount,
      paidBy: values.paidBy,
      date: values.date,
      category: values.category,
      split: splitFromForm(values),
    };
    dispatch(addExpense(expense));
    navigate('/', { state: 'added' });
  }

  return (
    <section className="page form-page">
      <h1>Add expense</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="description">Description</label>
            <input id="description" value={values.description} onChange={(event) => update('description', event.target.value)} />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>

          <div className="field">
            <label htmlFor="amount">Amount in ₹</label>
            <input id="amount" inputMode="decimal" value={values.amount} onChange={(event) => update('amount', event.target.value)} />
            {errors.amount && <p className="field-error">{errors.amount}</p>}
          </div>

          <div className="field">
            <label htmlFor="paidBy">Paid by</label>
            <select id="paidBy" value={values.paidBy} onChange={(event) => update('paidBy', event.target.value)}>
              <option value="">Select a member</option>
              {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
            {errors.paidBy && <p className="field-error">{errors.paidBy}</p>}
          </div>

          <div className="field">
            <label htmlFor="date">Date</label>
            <input id="date" type="date" value={values.date} onChange={(event) => update('date', event.target.value)} />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={values.category}
              onChange={(event) => update('category', event.target.value === '' ? '' : isCategory(event.target.value) ? event.target.value : '')}
            >
              <option value="">Select a category</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>

          <fieldset className="field split-field">
            <legend>Split</legend>
            <div className="split-types">
              <label><input type="radio" name="splitType" checked={values.splitType === 'equal'} onChange={() => update('splitType', 'equal')} /> Equally</label>
              <label><input type="radio" name="splitType" checked={values.splitType === 'exact'} onChange={() => update('splitType', 'exact')} /> Exact amounts</label>
              <label><input type="radio" name="splitType" checked={values.splitType === 'percent'} onChange={() => update('splitType', 'percent')} /> Percentages</label>
            </div>

            {values.splitType === 'equal' && (
              <div className="member-options">
                {members.map((member) => (
                  <label key={member.id}>
                    <input
                      type="checkbox"
                      checked={values.memberIds.includes(member.id)}
                      onChange={(event) => {
                        const selected = event.target.checked
                          ? [...values.memberIds, member.id]
                          : values.memberIds.filter((id) => id !== member.id);
                        update('memberIds', selected);
                      }}
                    />
                    {member.name}
                  </label>
                ))}
              </div>
            )}

            {values.splitType === 'exact' && (
              <div className="member-options">
                {members.map((member) => (
                  <label key={member.id}>
                    <span>{member.name}</span>
                    <input
                      inputMode="decimal"
                      aria-label={`Exact amount for ${member.name}`}
                      value={values.exact[member.id] ?? ''}
                      onChange={(event) => update('exact', { ...values.exact, [member.id]: event.target.value })}
                    />
                  </label>
                ))}
              </div>
            )}

            {values.splitType === 'percent' && (
              <div className="member-options">
                {members.map((member) => (
                  <label key={member.id}>
                    <span>{member.name}</span>
                    <input
                      inputMode="decimal"
                      aria-label={`Percentage for ${member.name}`}
                      value={values.percent[member.id] ?? ''}
                      onChange={(event) => update('percent', { ...values.percent, [member.id]: event.target.value })}
                    />
                  </label>
                ))}
              </div>
            )}
            {errors.split && <p className="field-error">{errors.split}</p>}
          </fieldset>
        </div>

        <div className="form-actions">
          <button type="submit">Save</button>
          <button type="button" className="secondary" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
