import { StatusBadge } from '../../../components';
import type { RailUnit } from '../../../local-database';
import { humanize, railStatusTone } from '../../../utils';

interface RailUnitTableProps {
  units: RailUnit[];
}

// Battery under 40% is flagged, since a failing battery can stop the unit's cooling.
const LOW_BATTERY = 40;

export default function RailUnitTable({ units }: RailUnitTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Unit</th>
            <th className="px-3 py-2 font-medium">Location</th>
            <th className="px-3 py-2 font-medium">Temperature</th>
            <th className="px-3 py-2 font-medium">Fuel</th>
            <th className="px-3 py-2 font-medium">Battery</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Note</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {units.map((unit) => (
            <tr key={unit.id}>
              <td className="px-3 py-3 font-medium text-ink">{unit.id}</td>
              <td className="px-3 py-3">{unit.location}</td>
              <td className="px-3 py-3">
                {unit.temperatureC}°C <span className="text-muted">/ set {unit.setpointC}°C</span>
              </td>
              <td className="px-3 py-3">{unit.fuelPercent}%</td>
              <td className={`px-3 py-3 ${unit.batteryPercent < LOW_BATTERY ? 'text-amber-300' : ''}`}>
                {unit.batteryPercent}%
              </td>
              <td className="px-3 py-3">
                <StatusBadge label={humanize(unit.status)} tone={railStatusTone[unit.status]} />
              </td>
              <td className="px-3 py-3 text-muted">{unit.note || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
