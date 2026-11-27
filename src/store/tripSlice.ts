import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Expense } from '../types';
import { loadTripData, saveExpenses } from '../utils/storage';

const tripData = loadTripData();
type TripState = {
  members: typeof tripData.members;
  expenses: Expense[];
};

const initialState: TripState = tripData;

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    addExpense(state, action: PayloadAction<Expense>) {
      state.expenses.push(action.payload);
      saveExpenses(state.expenses);
    },
    deleteExpense(state, action: PayloadAction<string>) {
      state.expenses = state.expenses.filter((expense) => expense.id !== action.payload);
      saveExpenses(state.expenses);
    },
  },
});

export const { addExpense, deleteExpense } = tripSlice.actions;
export default tripSlice.reducer;
