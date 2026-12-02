import { RESPONSIBILITIES } from '../../../config/permissions';

// What you are responsible for. The service layer enforces the same permissions.
export default function ResponsibilitiesCard() {
  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="resp-h">
      <h2 id="resp-h" className="text-lg text-ink">
        Your responsibilities
      </h2>
      <p className="mt-1 text-sm text-muted">Day-to-day work across incidents, Shop jobs, parts and rail units.</p>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm text-ink">
        {RESPONSIBILITIES.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
