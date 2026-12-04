/**
 * Marca gráfica. Un trazo arquitectónico, no un icono de casita: la silueta
 * de un vano con dintel. Hereda `currentColor` para servir igual sobre papel
 * que sobre fotografía.
 */
export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <path
        d="M4 14.5 16 5l12 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M8 16v11h16V16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path d="M13.5 27v-7.5h5V27" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
