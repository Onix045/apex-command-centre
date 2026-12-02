// Line icons drawn on a 24px grid, matching the reference: solid strokes, rounded ends, no fills.
// Kept in-house so the app needs no icon package. Each entry is a list of SVG path commands.
export type IconName =
  | 'home'
  | 'wrench'
  | 'train'
  | 'truck'
  | 'brain'
  | 'user'
  | 'chevron-right'
  | 'chevron-down'
  | 'arrow-right'
  | 'document'
  | 'phone'
  | 'database'
  | 'bell'
  | 'mail';

const PATHS: Record<IconName, string[]> = {
  // House: pitched roof, walls, and a centred door.
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20h14V9.5', 'M10 20v-5h4v5'],

  // Open-end wrench: head at top right, handle running to bottom left.
  wrench: [
    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  ],

  // Front-facing locomotive: rounded body, cab window, headlights, a band and two wheels.
  train: [
    'M6 3h12a2 2 0 0 1 2 2v12l-2 3H6l-2-3V5a2 2 0 0 1 2-2z',
    'M8 6h8v4H8z',
    'M4 12.5h16',
    'M8.5 16h.01',
    'M15.5 16h.01',
    'M8 21l-1.5 2',
    'M16 21l1.5 2',
  ],

  // Side-view box truck: cargo box, cab with window, and two wheels.
  truck: [
    'M2 6h12v10H2z',
    'M14 9h4.5l3.5 4v3h-8z',
    'M16 10.5h2.5l1.8 2.2H16z',
    'M5 17.5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    'M17 17.5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  ],

  // Brain seen from the side: two lobes with a centre fissure.
  brain: [
    'M9.5 4.5C7 4.5 5 6.4 5 8.8c-1.5.5-2.5 1.8-2.5 3.4 0 1.7 1.2 3 2.8 3.2.2 2.1 2 3.6 4.2 3.6.9 0 1.6-.3 2.4-.8V5.2c-.8-.5-1.7-.7-2.5-.7z',
    'M14.5 4.5c2.5 0 4.5 1.9 4.5 4.3 1.5.5 2.5 1.8 2.5 3.4 0 1.7-1.2 3-2.8 3.2-.2 2.1-2 3.6-4.2 3.6-.9 0-1.6-.3-2.4-.8V5.2c.8-.5 1.7-.7 2.5-.7z',
    'M12 6v13',
  ],

  // Person: head and shoulders.
  user: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'],

  'chevron-right': ['M9 6l6 6-6 6'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],

  // Document with a folded corner and three text lines.
  document: ['M6 3h9l4 4v14H6z', 'M15 3v4h4', 'M9 11h6', 'M9 14.5h6', 'M9 18h6'],

  // Telephone handset.
  phone: [
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  ],

  // Bell: notifications.
  bell: ['M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9z', 'M10.3 20a2 2 0 0 0 3.4 0'],

  // Envelope: a message or notice.
  mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],

  // Stacked cylinder: a database.
  database: [
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z',
    'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6',
    'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ],
};

interface IconProps {
  name: IconName;
  className?: string;
}

export default function Icon({ name, className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
