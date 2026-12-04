'use client';

import { useEffect, useRef } from 'react';

/**
 * Aparición al entrar en pantalla.
 *
 * Un IntersectionObserver en lugar de animar al cargar: el contenido de más
 * abajo se presenta cuando el visitante llega a él, y lo que ya está visible
 * no se mueve. El estado inicial y la transición viven en CSS (.reveal), así
 * que el contenido es visible aunque el JavaScript no llegue nunca —
 * `data-visible` se fija también en el primer render del observador.
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.visible = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.dataset.visible = 'true';
            observer.unobserve(node);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
