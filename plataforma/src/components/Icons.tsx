/**
 * Iconografía de atributos.
 *
 * Antes eran emoji (🛏 🛁 🚗 📐). Un emoji se dibuja distinto en cada sistema
 * operativo, no hereda el color del texto y lee como mensaje de chat: es el
 * detalle que más delata a un sitio hecho con plantilla. Estos trazos son
 * uniformes, heredan `currentColor` y pesan menos de 1 KB en total.
 */

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export type IconName = 'bed' | 'bath' | 'car' | 'area' | 'lot';

export function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  switch (name) {
    case 'bed':
      return (
        <svg {...base} className={className}>
          <path d="M3 18V8m0 4h18v6M3 12h4a3 3 0 0 1 3 3v-3" />
          <path d="M21 18v-3a3 3 0 0 0-3-3h-4" />
          <circle cx="7.5" cy="9.5" r="1.6" />
        </svg>
      );
    case 'bath':
      return (
        <svg {...base} className={className}>
          <path d="M3 11h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3Z" />
          <path d="M7 11V6a2 2 0 0 1 4 0M6 20l1-2m11 2-1-2" />
        </svg>
      );
    case 'car':
      return (
        <svg {...base} className={className}>
          <path d="M4 16v-3l1.8-4.4A2 2 0 0 1 7.6 7h8.8a2 2 0 0 1 1.8 1.6L20 13v3" />
          <path d="M3 16h18v2h-3v-2M6 18H3v-2" />
          <circle cx="7.5" cy="16" r="1.2" />
          <circle cx="16.5" cy="16" r="1.2" />
        </svg>
      );
    case 'area':
      return (
        <svg {...base} className={className}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
          <path d="M8 3.5V8H3.5M16 20.5V16h4.5" />
        </svg>
      );
    case 'lot':
      return (
        <svg {...base} className={className}>
          <path d="M3 20h18M5 20V9l7-5 7 5v11" />
        </svg>
      );
  }
}
