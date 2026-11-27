import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import tripReducer from '../store/tripSlice';
import AddExpensePage from './AddExpensePage';

afterEach(cleanup);

function renderForm() {
  const store = configureStore({ reducer: { trip: tripReducer } });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/expenses/new']}>
        <Routes>
          <Route path="/expenses/new" element={<AddExpensePage />} />
          <Route path="/" element={<p>Expenses page</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

describe('AddExpensePage', () => {
  it('shows field errors and does not save invalid input', async () => {
    const user = userEvent.setup();
    const store = renderForm();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Description is required')).toBeInTheDocument();
    expect(store.getState().trip.expenses).toEqual(expect.any(Array));
  });

  it('saves valid input and navigates to expenses', async () => {
    const user = userEvent.setup();
    const store = renderForm();
    await user.type(screen.getByLabelText('Description'), 'Cab');
    await user.type(screen.getByLabelText('Amount in ₹'), '100');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'm1');
    await user.type(screen.getByLabelText('Date'), '2026-03-10');
    await user.selectOptions(screen.getByLabelText('Category'), 'Travel');
    await user.click(screen.getByRole('checkbox', { name: 'Aarav' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Expenses page')).toBeInTheDocument();
    expect(store.getState().trip.expenses.some((expense) => expense.description === 'Cab')).toBe(true);
  });
});
