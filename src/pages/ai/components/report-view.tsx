import type { OperationsReport } from '../../../utils/report';

interface ReportViewProps {
  report: OperationsReport;
}

// Shows the operations report: one block per app, then the suggested business actions.
export default function ReportView({ report }: ReportViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        {report.sections.map((section) => (
          <section key={section.title} className="rounded-lg border border-line bg-canvas p-4">
            <h3 className="mb-2 text-sm font-semibold text-ink">{section.title}</h3>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
              {section.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="rounded-lg border border-line bg-canvas p-4">
        <h3 className="mb-2 text-sm font-semibold text-ink">Suggested actions</h3>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-ink">
          {report.actions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
