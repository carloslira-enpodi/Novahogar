'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandMark } from './BrandMark';

/**
 * Cabecera.
 *
 * Sobre el home se monta TRANSPARENTE encima de la fotografía del inmueble
 * destacado y se vuelve sólida al desplazarse. Es el recurso que convierte una
 * portada en una portada: la imagen llega hasta el borde superior de la
 * pantalla en lugar de empezar debajo de una barra blanca.
 *
 * Es cliente porque necesita dos cosas que solo existen en el navegador: la
 * posición de desplazamiento y la ruta actual. Recibe los datos del inquilino
 * por props, así que no consulta nada.
 */

const NAV = [
  { href: '/propiedades?operacion=sale', label: 'Venta' },
  { href: '/propiedades?operacion=rental', label: 'Renta' },
  { href: '/propiedades', label: 'Portafolio' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

export function SiteHeader({
  name,
  phone,
  phoneLabel,
}: {
  name: string;
  phone: string | null;
  phoneLabel: string | null;
}) {
  const pathname = usePathname();
  const overHero = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // El menú se cierra al cambiar de página; si no, queda abierto sobre la nueva.
  useEffect(() => setOpen(false), [pathname]);

  // Con el panel abierto el fondo no debe desplazarse detrás.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const transparent = overHero && !scrolled && !open;

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-500 ${
        transparent
          ? 'border-b border-transparent text-white'
          : 'border-b border-sand bg-paper/85 text-ink backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={`${name} — inicio`}>
          <BrandMark className={transparent ? 'h-7 w-7 text-white' : 'h-7 w-7 text-clay'} />
          <span className="flex flex-col leading-none">
            <span className="display text-[1.35rem] leading-none">
              Nova<span className="font-normal italic">hogar</span>
            </span>
            <span
              className={`eyebrow mt-1 text-[0.58rem] ${
                transparent ? 'text-white/70' : 'text-ink-mute'
              }`}
            >
              Bienes Raíces · CDMX
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="link-underline text-[0.78rem] font-medium uppercase tracking-[0.1em]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {phone && phoneLabel && (
            <a
              href={`tel:+52${phone}`}
              className={`hidden items-center gap-2 border px-4 py-2 text-[0.78rem] font-medium tabular transition-colors sm:inline-flex ${
                transparent
                  ? 'border-white/40 hover:border-white hover:bg-white/10'
                  : 'border-sand hover:border-ink hover:bg-bone'
              }`}
              style={{ borderRadius: 'var(--radius)' }}
            >
              {phoneLabel}
            </a>
          )}

          <Link
            href="/contacto"
            className="hidden bg-clay px-5 py-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-clay-ink sm:inline-block"
            style={{ borderRadius: 'var(--radius)' }}
          >
            Agenda una visita
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-movil"
            className="flex h-10 w-10 items-center justify-center lg:hidden"
          >
            <span className="sr-only">{open ? 'Cerrar menú' : 'Abrir menú'}</span>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Panel móvil: enlaces grandes en serif, uno por renglón, con filete. */}
      {open && (
        <div id="menu-movil" className="border-t border-sand bg-paper lg:hidden">
          <nav aria-label="Navegación principal" className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            <ul className="divide-y divide-sand">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="display flex items-center justify-between py-4 text-2xl text-ink"
                  >
                    {item.label}
                    <span aria-hidden="true" className="text-base text-clay">→</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-col gap-3 pb-2">
              <Link
                href="/contacto"
                className="bg-clay px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.08em] text-white"
                style={{ borderRadius: 'var(--radius)' }}
              >
                Agenda una visita
              </Link>
              {phone && phoneLabel && (
                <a
                  href={`tel:+52${phone}`}
                  className="border border-sand px-5 py-3 text-center text-sm font-medium text-ink tabular"
                  style={{ borderRadius: 'var(--radius)' }}
                >
                  {phoneLabel}
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
