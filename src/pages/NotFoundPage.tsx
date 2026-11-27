import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="page page-centered">
      <h1>Page not found</h1>
      <Link className="button" to="/">Back to Expenses</Link>
    </section>
  );
}
