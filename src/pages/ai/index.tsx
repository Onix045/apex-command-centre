import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageHeader, StatusBadge } from '../../components';
import { useAsync } from '../../hooks';
import { SUGGESTED_QUESTIONS, answerQuestion } from '../../utils/assistant';
import type { OperationsSnapshot } from '../../utils/assistant';
import { buildReport } from '../../utils/report';
import type { OperationsReport } from '../../utils/report';
import {
  listFollowUps,
  listIncidents,
  listParts,
  listRailUnits,
  listTechnicians,
  listWorkOrders,
} from '../../utils/serverProvider';
import ReportView from './components/report-view';

const loadData = async () => {
  const [incidents, workOrders, railUnits, parts, followUps, technicians] = await Promise.all([
    listIncidents(),
    listWorkOrders(),
    listRailUnits(),
    listParts(),
    listFollowUps(),
    listTechnicians(),
  ]);
  return { incidents, workOrders, railUnits, parts, followUps, technicians };
};

interface Exchange {
  question: string;
  answer: string;
}

// Assistant (questions and answers) plus the operations report, both built from the same data as the four apps.
export default function AiPage() {
  const { data, loading, error } = useAsync(loadData);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<Exchange[]>([]);
  const [report, setReport] = useState<OperationsReport | null>(null);

  const snapshot = (): OperationsSnapshot | null =>
    data
      ? { incidents: data.incidents, workOrders: data.workOrders, railUnits: data.railUnits, followUps: data.followUps }
      : null;

  const ask = (text: string) => {
    const trimmed = text.trim();
    const current = snapshot();
    if (!trimmed || !current) return;
    setHistory((prev) => [...prev, { question: trimmed, answer: answerQuestion(trimmed, current) }]);
    setQuestion('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(question);
  };

  const generateReport = () => {
    if (data) setReport(buildReport(data));
  };

  return (
    <>
      <PageHeader
        title="Apex AI"
        description="Assistant, reporting and analysis across Apex OTR, Shop and Rail. Simulated from sample data."
        actions={<StatusBadge label="Simulated" tone="warning" />}
      />

      <section className="mb-6 rounded-xl border border-line bg-surface p-5" aria-label="Operations report">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg text-ink">Operations report</h2>
          <button
            type="button"
            onClick={generateReport}
            disabled={!data}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {report ? 'Refresh report' : 'Generate report'}
          </button>
        </div>
        {report ? (
          <div className="mt-4">
            <ReportView report={report} />
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">
            Summarises OTR, Shop, Rail and follow-ups, with suggested actions.
          </p>
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5" aria-label="Assistant">
        <h2 className="mb-4 text-lg text-ink">Assistant</h2>
        {loading && <p className="text-sm text-muted">Loading data…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => ask(suggestion)}
              disabled={!data}
              className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink hover:bg-white/5 disabled:opacity-60"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <ul className="mb-4 flex flex-col gap-4" aria-live="polite">
          {history.length === 0 && <li className="text-sm text-muted">Ask a question or pick a suggestion above.</li>}
          {history.map((exchange, index) => (
            <li key={index} className="flex flex-col gap-2">
              <p className="self-end rounded-lg bg-brand px-3 py-2 text-sm text-white">{exchange.question}</p>
              <p className="self-start rounded-lg bg-white/10 px-3 py-2 text-sm text-ink">{exchange.answer}</p>
            </li>
          ))}
        </ul>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="ai-question" className="sr-only">
            Ask a question
          </label>
          <input
            id="ai-question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={!data}
            placeholder="e.g. Which rail units need attention?"
            className="flex-1 rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!data}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Ask
          </button>
        </form>
      </section>
    </>
  );
}
