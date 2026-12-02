import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components';
import { incidentPath } from '../../../config';
import type { Incident } from '../../../local-database';
import { formatDateTime, humanize, incidentStatusTone, priorityTone } from '../../../utils';

interface IncidentTableProps {
  incidents: Incident[];
}

export default function IncidentTable({ incidents }: IncidentTableProps) {
  if (incidents.length === 0) return <p className="text-sm text-muted">No incidents. Create one to start the queue.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Incident</th>
            <th className="px-3 py-2 font-medium">Unit</th>
            <th className="px-3 py-2 font-medium">Location</th>
            <th className="px-3 py-2 font-medium">Priority</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Reported</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {incidents.map((incident) => (
            <tr key={incident.id} className="hover:bg-white/5">
              <td className="px-3 py-3">
                <Link to={incidentPath(incident.id)} className="font-medium text-brand hover:underline">
                  {incident.id}
                </Link>
                <p className="text-xs text-muted">{incident.description}</p>
              </td>
              <td className="px-3 py-3">{incident.unitNumber}</td>
              <td className="px-3 py-3">{incident.location}</td>
              <td className="px-3 py-3">
                <StatusBadge label={humanize(incident.priority)} tone={priorityTone[incident.priority]} />
              </td>
              <td className="px-3 py-3">
                <StatusBadge label={humanize(incident.status)} tone={incidentStatusTone[incident.status]} />
              </td>
              <td className="px-3 py-3 text-muted">{formatDateTime(incident.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
