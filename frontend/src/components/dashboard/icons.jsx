// Shared stroke-icon set for the dashboard. One family, one weight — the
// geometry is the official Lucide (lucide.dev, ISC) 24×24 vocabulary, pulled
// from the lucide-static CDN distribution and inlined as plain SVG so icons
// render offline with no icon-font or react-icons dependency. Keep additions
// in the same family: fetch the official SVG, convert, paste.

import { cloneElement } from 'react';

export const ICONS = {
  home: [
    <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />,
    <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  ],
  work: [
    <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />,
    <rect width="20" height="14" x="2" y="6" rx="2" />,
  ],
  plan: [
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />,
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />,
    <path d="M12 11h4" />,
    <path d="M12 16h4" />,
    <path d="M8 11h.01" />,
    <path d="M8 16h.01" />,
  ],
  practice: [
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />,
  ],
  mics: [
    <path d="M12 19v3" />,
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />,
    <rect x="9" y="2" width="6" height="13" rx="3" />,
  ],
  projects: [
    <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />,
    <path d="M12 22V12" />,
    <polyline points="3.29 7 12 12 20.71 7" />,
    <path d="m7.5 4.27 9 5.15" />,
  ],
  clock: [
    <path d="M12 6v6l4 2" />,
    <circle cx="12" cy="12" r="10" />,
  ],
  squad: [
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />,
    <path d="M16 3.128a4 4 0 0 1 0 7.744" />,
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />,
    <circle cx="9" cy="7" r="4" />,
  ],
  syllabus: [
    <path d="M12 7v14" />,
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />,
  ],
  launch: [
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />,
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />,
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />,
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />,
  ],
  check: [
    <path d="M20 6 9 17l-5-5" />,
  ],
  code: [
    <path d="m16 18 6-6-6-6" />,
    <path d="m8 6-6 6 6 6" />,
  ],
  plus: [
    <path d="M5 12h14" />,
    <path d="M12 5v14" />,
  ],
  hash: [
    <line x1="4" x2="20" y1="9" y2="9" />,
    <line x1="4" x2="20" y1="15" y2="15" />,
    <line x1="10" x2="8" y1="3" y2="21" />,
    <line x1="16" x2="14" y1="3" y2="21" />,
  ],
  moon: [
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  ],
  sun: [
    <circle cx="12" cy="12" r="4" />,
    <path d="M12 2v2" />,
    <path d="M12 20v2" />,
    <path d="m4.93 4.93 1.41 1.41" />,
    <path d="m17.66 17.66 1.41 1.41" />,
    <path d="M2 12h2" />,
    <path d="M20 12h2" />,
    <path d="m6.34 17.66-1.41 1.41" />,
    <path d="m19.07 4.93-1.41 1.41" />,
  ],
  target: [
    <circle cx="12" cy="12" r="10" />,
    <circle cx="12" cy="12" r="6" />,
    <circle cx="12" cy="12" r="2" />,
  ],
  zap: [
    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />,
  ],
  incident: [
    <path d="M7 18v-6a5 5 0 1 1 10 0v6" />,
    <path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" />,
    <path d="M21 12h1" />,
    <path d="M18.5 4.5 18 5" />,
    <path d="M2 12h1" />,
    <path d="M12 2v1" />,
    <path d="m4.929 4.929.707.707" />,
    <path d="M12 12v6" />,
  ],
  postmortem: [
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />,
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />,
    <path d="M10 9H8" />,
    <path d="M16 13H8" />,
    <path d="M16 17H8" />,
  ],
  record: [
    <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />,
    <circle cx="12" cy="8" r="6" />,
  ],
  lock: [
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />,
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />,
  ],
  flame: [
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
  ],
  snowflake: [
    <line x1="2" x2="22" y1="12" y2="12" />,
    <line x1="12" x2="12" y1="2" y2="22" />,
    <path d="m20 16-4-4 4-4" />,
    <path d="m4 8 4 4-4 4" />,
    <path d="m16 4-4 4-4-4" />,
    <path d="m8 20 4-4 4 4" />,
  ],
  chevron: [
    <path d="m9 18 6-6-6-6" />,
  ],
  arrow: [
    <path d="M5 12h14" />,
    <path d="m12 5 7 7-7 7" />,
  ],
  external: [
    <path d="M15 3h6v6" />,
    <path d="M10 14 21 3" />,
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />,
  ],
  calendar: [
    <path d="M8 2v4" />,
    <path d="M16 2v4" />,
    <rect width="18" height="18" x="3" y="4" rx="2" />,
    <path d="M3 10h18" />,
    <path d="M8 14h.01" />,
    <path d="M12 14h.01" />,
    <path d="M16 14h.01" />,
    <path d="M8 18h.01" />,
    <path d="M12 18h.01" />,
    <path d="M16 18h.01" />,
  ],
  megaphone: [
    <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />,
    <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />,
    <path d="M8 6v8" />,
  ],
  graduation: [
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />,
    <path d="M22 10v6" />,
    <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />,
  ],
  share: [
    <circle cx="18" cy="5" r="3" />,
    <circle cx="6" cy="12" r="3" />,
    <circle cx="18" cy="19" r="3" />,
    <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />,
    <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />,
  ],
  copy: [
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />,
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />,
  ],
  save: [
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />,
  ],
  sparkle: [
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />,
    <path d="M20 3v4" />,
    <path d="M22 5h-4" />,
    <path d="M4 17v2" />,
    <path d="M5 18H3" />,
  ],
  user: [
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />,
    <circle cx="12" cy="7" r="4" />,
  ],
};

export function Icon({ name, size = 20, strokeWidth = 1.7, filled = false }) {
  const shapes = ICONS[name] || ICONS.home;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="qd-ic"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes.map((shape, i) => cloneElement(shape, { key: i }))}
    </svg>
  );
}
