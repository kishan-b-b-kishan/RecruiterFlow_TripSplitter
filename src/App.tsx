import { NavLink, Route, Routes } from 'react-router-dom';
import ExpensesPage from './pages/ExpensesPage';
import AddExpensePage from './pages/AddExpensePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <div className="app-shell">
      <nav className="navbar" aria-label="Main navigation">
        <div className="nav-brand">Trip Splitter</div>
        <div className="nav-links">
          <NavLink to="/" end>Expenses</NavLink>
          <NavLink to="/expenses/new">Add expense</NavLink>
        </div>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<ExpensesPage />} />
          <Route path="/expenses/new" element={<AddExpensePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}
