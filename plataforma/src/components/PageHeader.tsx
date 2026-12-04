import Link from 'next/link';

/**
 * Encabezado de página interior.
 *
 * Una sola franja en papel cálido con ruta de navegación, antetítulo, titular
 * en serif y entradilla. Está extraída a un componente para que el listado,
 * las landings de zona, Nosotros y Contacto abran EXACTAMENTE igual: la
 * repetición es lo que hace que un sitio se lea como un sitio y no como cuatro
 * páginas sueltas.
 */
export function PageHeader({
  crumbs,
  eyebrow,
  title,
  lede,
  children,
}: {
  crumbs: Array<{ label: string; href?: string }>;
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-sand bg-bone">
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-10 sm:px-8 sm:pb-16">
        <Breadcrumbs crumbs={crumbs} />

        {eyebrow && <p className="eyebrow mt-8 text-clay-ink">{eyebrow}</p>}

        <h1 className="display mt-3 max-w-3xl text-[2rem] leading-[1.12] sm:text-[2.9rem]">
          {title}
        </h1>

        {lede && (
          <div className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft">
            {lede}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Ruta de navegación">
      <ol className="flex flex-wrap items-center gap-x-2 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-ink-mute">
        {crumbs.map((crumb, i) => (
          <li key={`${crumb.label}-${i}`} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-ink-faint">/</span>}
            {crumb.href ? (
              <Link href={crumb.href} className="link-underline hover:text-ink">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-ink">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
