export type SkillLogoId =
  | 'figma'
  | 'photoshop'
  | 'canva'
  | 'html'
  | 'css'
  | 'react'
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'dart'
  | 'orange'
  | 'powerbi'
  | 'flutter'
  | 'notion'
  | 'github'
  | 'tailwind';

export function SkillLogo({ id }: { id: SkillLogoId }) {
  switch (id) {
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 2h3.5v6.5H8.5a3.25 3.25 0 0 1 0-6.5Z" fill="#F24E1E" />
          <path d="M12 2h3.5a3.25 3.25 0 0 1 0 6.5H12V2Z" fill="#FF7262" />
          <path d="M12 12a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0Z" fill="#1ABCFE" />
          <path d="M8.5 8.5H12V15H8.5a3.25 3.25 0 0 1 0-6.5Z" fill="#A259FF" />
          <path d="M8.5 15H12v3.25A3.25 3.25 0 1 1 8.5 15Z" fill="#0ACF83" />
        </svg>
      );
    case 'photoshop':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#001E36" />
          <text x="12" y="15.8" textAnchor="middle" fill="#31A8FF" fontSize="10.5" fontWeight="800" fontFamily="Inter Tight, sans-serif">
            Ps
          </text>
        </svg>
      );
    case 'canva':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="canvaGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="55%" stopColor="#5A5DF0" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="10" fill="url(#canvaGrad)" />
          <text x="12" y="15.6" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700" fontStyle="italic" fontFamily="Instrument Serif, serif">
            C
          </text>
        </svg>
      );
    case 'html':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 3l1.4 16.2L12 21l6.6-1.8L20 3H4Z" fill="#E34F26" />
          <path d="M12 4.4v15.2l5.3-1.5L18.4 4.4H12Z" fill="#EF652A" />
          <path d="M7.5 7.5h9l-.2 2H9.7l.2 2h6.2l-.5 5.3-3.6 1-3.6-1-.2-2.6h2l.1 1.1 1.7.5 1.7-.5.2-2H8l-.5-5.8Z" fill="#ffffff" />
        </svg>
      );
    case 'css':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 3l1.4 16.2L12 21l6.6-1.8L20 3H4Z" fill="#1572B6" />
          <path d="M12 4.4v15.2l5.3-1.5L18.4 4.4H12Z" fill="#33A9DC" />
          <path d="M7.5 7.5h9l-.2 2H9.7l.2 1.8h6.2l-.5 5.5-3.6 1-3.6-1-.2-2.5h2l.1 1 1.7.5 1.7-.5.2-2.1H8l-.5-5.7Z" fill="#ffffff" />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#00D8FF" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'java':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9.5 14.5c2.2 1.1 5.4.9 6.6-.4" stroke="#E76F00" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8.5 17c3 1.2 6.8.9 8-.5" stroke="#5382A1" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 19.5c3.5 1 7.8.8 9.2-.3" stroke="#E76F00" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12.2 3.5c1.5 1.5-1.5 2.8-.2 4.4.9 1.1-.5 2.2-1.2 3" stroke="#E76F00" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M14.8 4.8c1.1 1.2-1 2.2 0 3.5" stroke="#E76F00" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16.8 12.2c1.4-.2 2.2.7 1.8 1.8-.3.9-1.2 1.3-2.1 1.3" stroke="#5382A1" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#F7DF1E" />
          <text x="14.5" y="18.5" textAnchor="middle" fill="#111218" fontSize="10.5" fontWeight="800" fontFamily="Inter Tight, sans-serif">
            JS
          </text>
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#3178C6" />
          <text x="14.2" y="18.5" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800" fontFamily="Inter Tight, sans-serif">
            TS
          </text>
        </svg>
      );
    case 'dart':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6.5L13.5 3 21 10.5V18h-4.5L6 7.5V6.5Z" fill="#0175C2" />
          <path d="M6 7.5l10.5 10.5H11L3.5 10.5 6 7.5Z" fill="#13B9FD" />
          <path d="M16.5 18H21v-7.5l-4.5-4.5V18Z" fill="#00D2B8" />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="13.5" r="7.5" fill="#FF7900" />
          <circle cx="10" cy="12" r="2.2" fill="#FFA94D" opacity="0.7" />
          <path d="M12 6c0-2 1.8-3.5 4-3.5-.3 2-1.8 3.5-4 3.5Z" fill="#3FA535" />
        </svg>
      );
    case 'powerbi':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="13" width="3.8" height="8" rx="1" fill="#F2C811" />
          <rect x="10.1" y="8" width="3.8" height="13" rx="1" fill="#E6AD10" />
          <rect x="16.2" y="3" width="3.8" height="18" rx="1" fill="#C98D07" />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.2 3L5.2 12l2.8 2.8L19.8 3h-5.6Z" fill="#47C5FB" />
          <path d="M14.2 11.4l-4.8 4.8 2.8 2.8 7.6-7.6h-5.6Z" fill="#47C5FB" />
          <path d="M12.2 19l2 2h5.6l-4.8-4.8-2.8 2.8Z" fill="#00569E" />
        </svg>
      );
    case 'notion':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#ffffff" stroke="#111218" strokeWidth="1.8" />
          <path d="M7.5 17V7h2.2l4.8 6.8V7h2v10h-2.1L9.5 10.1V17h-2Z" fill="#111218" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="#111218" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.23 10.23 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 6.5c-2.67 0-4.33 1.33-5 4 1-.67 2.17-1 3.5-1 .76 0 1.3.37 1.9.98.98.99 2.11 2.14 4.6 2.14 2.67 0 4.33-1.33 5-4-1 .67-2.17 1-3.5 1-.76 0-1.3-.37-1.9-.98C15.62 7.65 14.49 6.5 12 6.5ZM7 12.5c-2.67 0-4.33 1.33-5 4 1-.67 2.17-1 3.5-1 .76 0 1.3.37 1.9.98.98.99 2.11 2.14 4.6 2.14 2.67 0 4.33-1.33 5-4-1 .67-2.17 1-3.5 1-.76 0-1.3-.37-1.9-.98-.98-.99-2.11-2.14-4.6-2.14Z"
            fill="#38BDF8"
          />
        </svg>
      );
  }
}
