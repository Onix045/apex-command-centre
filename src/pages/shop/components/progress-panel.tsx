import type { WorkOrder, WorkOrderStatus } from '../../../local-database';
import { humanize } from '../../../utils';

const STEPS: WorkOrderStatus[] = ['queued', 'in-progress', 'ready-to-invoice'];

interface ProgressPanelProps {
  order: WorkOrder;
  onChange: (status: WorkOrderStatus) => Promise<void>;
  disabled: boolean;
}

// Step 4: the technician's progress through the job. Starting work requires an assigned technician.
export default function ProgressPanel({ order, onChange, disabled }: ProgressPanelProps) {
  const locked = order.status === 'invoiced';
  // An invoiced job has finished every step.
  const current = locked ? STEPS.length - 1 : STEPS.indexOf(order.status);

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="step-progress">
      <h2 id="step-progress" className="text-lg text-ink">
        4 · Progress
      </h2>
      <ol className="mt-4 flex flex-col gap-2 text-sm">
        {STEPS.map((step) => {
          const done = current >= STEPS.indexOf(step);
          return (
            <li key={step} className={done ? 'text-ink' : 'text-muted'}>
              <span
                aria-hidden="true"
                className={`mr-2 inline-block h-2 w-2 rounded-full ${done ? 'bg-brand' : 'bg-zinc-600'}`}
              />
              {humanize(step)}
            </li>
          );
        })}
      </ol>
      <label className="mt-4 flex flex-col gap-1 text-sm">
        Change status
        <select
          value={order.status}
          disabled={disabled || locked}
          onChange={(e) => onChange(e.target.value as WorkOrderStatus)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
        >
          {STEPS.map((step) => (
            <option key={step} value={step}>
              {humanize(step)}
            </option>
          ))}
          {locked && <option value="invoiced">Invoiced</option>}
        </select>
      </label>
    </section>
  );
}
