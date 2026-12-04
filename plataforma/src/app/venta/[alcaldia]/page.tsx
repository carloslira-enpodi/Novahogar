/**
 * Landing de zona: "Casas en venta en Coyoacán".
 *
 * Estas páginas son la vía realista para captar búsquedas con un inventario
 * pequeño. El sitio actual no tiene ninguna. Se generan solas desde las
 * alcaldías que tienen propiedades publicadas.
 */

import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCurrentOrganization, getSiteUrl } from '@/lib/site';
import { listMunicipalities, listProperties } from '@/lib/repositories/properties';
import { PropertyCard } from '@/components/PropertyCard';
import { PageHeader } from '@/components/PageHeader';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo/jsonld';

export const revalidate = 900;

/*
 * SIN generateStaticParams: misma razón que en la ficha de propiedad.
 * El inquilino se resuelve con `headers()` en tiempo de petición, y el build
 * no tiene petición. Ver el comentario en propiedades/[slug]/page.tsx.
 */

type Params = Promise<{ alcaldia: string }>;

async function resolve(slug: string) {
  const org = await getCurrentOrganization();
  const municipalities = await listMunicipalities(org.id);
  const match = municipalities.find((m) => m.slug === slug);
  return { org, municipalities, match };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { alcaldia } = await params;
  const { match } = await resolve(alcaldia);
  if (!match) return { title: 'Zona no encontrada' };

  return {
    title: `Casas y departamentos en venta en ${match.name}`,
    description:
      `Propiedades en venta en ${match.name}. ${match.count} ` +
      `${match.count === 1 ? 'opción disponible' : 'opciones disponibles'} ` +
      'con asesoría personalizada en todo el proceso de compra.',
    alternates: { canonical: `/venta/${match.slug}` },
  };
}

export default async function ZonePage({ params }: { params: Params }) {
  const { alcaldia } = await params;
  const { org, municipalities, match } = await resolve(alcaldia);

  if (!match) notFound();

  const siteUrl = await getSiteUrl();
  const { items } = await listProperties(org.id, {
    municipality: match.slug,
    operation: 'sale',
    perPage: 24,
  });

  const others = municipalities.filter((m) => m.slug !== match.slug).slice(0, 5);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Inicio', url: siteUrl },
          { name: 'Propiedades', url: `${siteUrl}/propiedades` },
          { name: match.name, url: `${siteUrl}/venta/${match.slug}` },
        ])}
      />
      <JsonLd data={itemListJsonLd(items, siteUrl)} />

      <PageHeader
        crumbs={[
          { label: 'Inicio', href: '/' },
          { label: 'Propiedades', href: '/propiedades' },
          { label: match.name },
        ]}
        eyebrow={`${match.count} ${match.count === 1 ? 'propiedad' : 'propiedades'} en ${match.name}`}
        title={
          <>
            Casas y departamentos en venta
            <span className="block font-normal italic">en {match.name}</span>
          </>
        }
        lede={
          <div className="space-y-3">
            <p>
              {org.name} opera en {match.name} con asesoría completa: avalúo,
              documentación, gestión de crédito y escrituración.
            </p>
            <p>
              Si buscas vender tu propiedad en {match.name}, podemos ayudarte a
              determinar el precio correcto con un análisis comparativo de
              mercado y difundirla en los principales portales inmobiliarios.
            </p>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        {items.length === 0 ? (
          <div className="border border-sand bg-bone p-14 text-center">
            <p className="display text-xl text-ink">
              Sin inventario en esta zona por ahora
            </p>
            <p className="mt-3 text-sm text-ink-soft">
              <Link href="/contacto" className="font-semibold text-clay-ink underline">
                Déjanos tus datos
              </Link>{' '}
              y te avisamos en cuanto entre una propiedad en {match.name}.
            </p>
          </div>
        ) : (
          <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((property, i) => (
              <PropertyCard
                key={property.id}
                property={property}
                priority={i < 3}
                index={i}
              />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <nav
            aria-label="Otras zonas"
            className="mt-20 border-t border-sand pt-8"
          >
            <p className="eyebrow text-ink-mute">Explora otras zonas</p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {others.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/venta/${m.slug}`}
                    className="display text-lg text-ink"
                  >
                    <span className="link-underline">{m.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
