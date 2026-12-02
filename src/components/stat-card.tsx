import { Link } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  to?: string;
}

// A number with a label, optionally linking to the page it summarises.
export default function StatCard({ label, value, hint, to }: StatCardProps) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );

  const className = 'block rounded-xl border border-line bg-surface p-5';
  if (!to) return <div className={className}>{body}</div>;
  return (
    <Link to={to} className={`${className} transition hover:border-brand/60`}>
      {body}
    </Link>
  );
}
