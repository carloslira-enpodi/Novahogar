import Link from 'next/link';
import { listMunicipalities } from '@/lib/repositories/properties';
import { formatPhone } from '@/lib/format';
import { BrandMark } from './BrandMark';
import type { Organization } from '@/lib/types';

/**
 * Pie de página.
 *
 * Oscuro y a sangre: cierra el documento en lugar de desvanecerse en gris.
 * Lleva una llamada a la acción propia —captar propiedades, no solo
 * compradores— porque es el objetivo comercial de la inmobiliaria y el pie es
 * donde termina quien leyó todo.
 *
 * Las zonas se leen del inventario, no de una lista fija: así el pie nunca
 * enlaza a una landing de alcaldía que se quedó sin propiedades.
 */
export async function SiteFooter({ org }: { org: Organization }) {
  const municipalities = await listMunicipalities(org.id);
  const phoneLabel = org.phone ? formatPhone(org.phone) : null;

  return (
    <footer className="mt-24 bg-navy-deep text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 border-b border-white/15 py-16 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-clay">Tenemos compradores esperando</p>
            <h2 className="display mt-4 max-w-xl text-3xl leading-[1.15] sm:text-4xl">
              ¿Quieres vender o rentar tu propiedad en la Ciudad de México?
            </h2>
          </div>
          <div className="lg:text-right">
            <p className="max-w-md text-sm leading-relaxed text-white/70 lg:ml-auto">
              Avalúo comparativo de mercado, fotografía profesional y difusión en
              los portales donde buscan los compradores.
            </p>
            <Link
              href="/contacto"
              className="mt-6 inline-flex items-center gap-2 bg-clay px-6 py-3 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-white hover:text-navy-deep"
              style={{ borderRadius: 'var(--radius)' }}
            >
              Solicitar avalúo
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark className="h-7 w-7 text-clay" />
              <span className="display text-xl leading-none">
                Nova<span className="font-normal italic">hogar</span>
              </span>
            </div>
            {org.address && (
              <address className="mt-4 text-sm not-italic leading-relaxed text-white/60">
                {org.address}
              </address>
            )}
          </div>

          <FooterColumn title="Contacto">
            {phoneLabel && org.phone && (
              <FooterLink href={`tel:+52${org.phone}`}>{phoneLabel}</FooterLink>
            )}
            {org.email && <FooterLink href={`mailto:${org.email}`}>{org.email}</FooterLink>}
            <FooterLink href="/contacto">Agenda una visita</FooterLink>
          </FooterColumn>

          <FooterColumn title="Portafolio">
            <FooterLink href="/propiedades?operacion=sale">Propiedades en venta</FooterLink>
            <FooterLink href="/propiedades?operacion=rental">Propiedades en renta</FooterLink>
            <FooterLink href="/propiedades">Inventario completo</FooterLink>
            <FooterLink href="/nosotros">Nosotros</FooterLink>
          </FooterColumn>

          <FooterColumn title="Zonas">
            {municipalities.slice(0, 6).map((m) => (
              <FooterLink key={m.slug} href={`/venta/${m.slug}`}>
                {m.name}
              </FooterLink>
            ))}
          </FooterColumn>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          {/* Año dinámico: el sitio anterior llevaba "2018" congelado ocho años. */}
          <p>© {new Date().getFullYear()} {org.name}. Todos los derechos reservados.</p>
          <Link href="/aviso-de-privacidad" className="link-underline w-fit">
            Aviso de privacidad
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow text-white/45">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm text-white/75">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const internal = href.startsWith('/');
  return (
    <li>
      {internal ? (
        <Link href={href} className="link-underline">{children}</Link>
      ) : (
        <a href={href} className="link-underline">{children}</a>
      )}
    </li>
  );
}
