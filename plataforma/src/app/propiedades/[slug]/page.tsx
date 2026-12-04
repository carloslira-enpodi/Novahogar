import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCurrentOrganization, getSiteUrl, whatsappLink } from '@/lib/site';
import { getPropertyBySlug, listProperties } from '@/lib/repositories/properties';
import { JsonLd } from '@/components/JsonLd';
import { PropertyCard } from '@/components/PropertyCard';
import { ContactForm } from '@/components/ContactForm';
import { Breadcrumbs } from '@/components/PageHeader';
import { Icon, type IconName } from '@/components/Icons';
import { breadcrumbJsonLd, propertyJsonLd } from '@/lib/seo/jsonld';
import { formatArea, toSlug, truncate } from '@/lib/format';
import { PRICE_PLACEHOLDER } from '@/lib/display';
import { operationLabel, primaryOperation, zoneLabel } from '@/lib/types';

export const revalidate = 900;

/*
 * SIN generateStaticParams, a propósito.
 *
 * El inquilino se resuelve por dominio con `headers()`, que solo existe
 * durante una petición. `generateStaticParams` corre en el build, donde no
 * hay petición: la combinación produce DYNAMIC_SERVER_USAGE y la ruta
 * devuelve 500.
 *
 * La multi-inquilinía por host es incompatible con la generación estática en
 * build. Para recuperar el prerenderizado habría que fijar el inquilino en
 * build mediante una variable de entorno, cuando un despliegue sirva a una
 * sola inmobiliaria. Mientras tanto, estas rutas se renderizan por petición
 * igual que el home y el listado, que funcionan así.
 */

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const org = await getCurrentOrganization();
  const property = await getPropertyBySlug(org.id, slug);

  if (!property) return { title: 'Propiedad no encontrada' };

  const operation = primaryOperation(property);
  const zone = zoneLabel(property);

  // La meta description no menciona precio: el portal no lo publica.
  const description = property.description
    ? truncate(property.description, 155)
    : `${property.propertyType} ${operationLabel(operation?.type ?? 'sale').toLowerCase()} en ${zone}. Consulta disponibilidad con un asesor.`;

  return {
    // El título lleva marca por el template del layout: el sitio actual no.
    title: property.title,
    description,
    alternates: { canonical: `/propiedades/${property.slug}` },
    openGraph: {
      type: 'website',
      title: property.title,
      description,
      images: property.images.slice(0, 4).map((img) => ({ url: img.url, alt: img.alt })),
    },
  };
}

export default async function PropertyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const org = await getCurrentOrganization();
  const property = await getPropertyBySlug(org.id, slug);

  if (!property) notFound();

  const siteUrl = await getSiteUrl();
  const url = `${siteUrl}/propiedades/${property.slug}`;
  const operation = primaryOperation(property);
  const zone = zoneLabel(property);
  const wa = whatsappLink(org.whatsapp, { title: property.title, url });

  const related = property.municipality
    ? (await listProperties(org.id, { municipality: property.municipality, perPage: 4 }))
        .items.filter((p) => p.id !== property.id).slice(0, 3)
    : [];

  const specs = [
    property.bedrooms && { icon: 'bed' as IconName, label: 'Recámaras', value: String(property.bedrooms) },
    property.bathrooms && { icon: 'bath' as IconName, label: 'Baños', value: String(property.bathrooms) },
    property.parkingSpaces && { icon: 'car' as IconName, label: 'Estacionamiento', value: String(property.parkingSpaces) },
    property.constructionSize && { icon: 'area' as IconName, label: 'Construcción', value: formatArea(property.constructionSize)! },
    property.lotSize && { icon: 'lot' as IconName, label: 'Terreno', value: formatArea(property.lotSize)! },
  ].filter(Boolean) as Array<{ icon: IconName; label: string; value: string }>;

  return (
    <>
      {/* Datos estructurados: el sitio actual no tiene ninguno. */}
      <JsonLd data={propertyJsonLd(property, org, siteUrl)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Inicio', url: siteUrl },
          { name: 'Propiedades', url: `${siteUrl}/propiedades` },
          { name: property.title, url },
        ])}
      />

      <article>
        {/*
          Titular ANTES de la galería, como una lámina de revista: el visitante
          sabe qué está viendo antes de ver la fotografía. El sitio actual abre
          con el carrusel y el dato llega después.
        */}
        <header className="border-b border-sand bg-bone">
          <div className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8">
            <Breadcrumbs
              crumbs={[
                { label: 'Inicio', href: '/' },
                { label: 'Propiedades', href: '/propiedades' },
                ...(property.municipality
                  ? [{ label: property.municipality }]
                  : []),
              ]}
            />

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  {operation && (
                    <span className="eyebrow bg-navy px-3 py-1.5 text-white">
                      {operationLabel(operation.type)}
                    </span>
                  )}
                  <span className="eyebrow text-ink-mute">{property.propertyType}</span>
                </div>

                <h1 className="display mt-4 max-w-3xl text-[1.9rem] leading-[1.12] sm:text-[2.7rem]">
                  {property.title}
                </h1>

                {zone && <p className="mt-3 text-lg text-ink-soft">{zone}</p>}
              </div>

              {/*
                Sin precio: el lugar que ocupaba la cifra lo toma la llamada a
                la acción, que es el objetivo del portal (ver lib/display.ts).
              */}
              <div className="lg:text-right">
                <p className="eyebrow text-ink-mute">{PRICE_PLACEHOLDER}</p>
                <a
                  href="#informes"
                  className="mt-3 inline-flex items-center gap-2 bg-clay px-6 py-3.5 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-clay-ink"
                  style={{ borderRadius: 'var(--radius)' }}
                >
                  Solicitar informes
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </header>

        <Gallery images={property.images} title={property.title} />

        {specs.length > 0 && (
          <section aria-labelledby="caracteristicas" className="border-y border-sand">
            <h2 id="caracteristicas" className="sr-only">Características</h2>
            <dl className="mx-auto grid max-w-7xl divide-y divide-sand px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:grid-cols-5">
              {specs.map((spec) => (
                <div key={spec.label} className="flex items-center gap-4 py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <Icon name={spec.icon} className="h-6 w-6 shrink-0 text-clay" />
                  <div>
                    <dt className="eyebrow text-ink-mute">{spec.label}</dt>
                    <dd className="display mt-1 text-2xl text-ink tabular">{spec.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
            <div>
              {property.description && (
                <section aria-labelledby="descripcion">
                  <h2 id="descripcion" className="display text-2xl text-ink">
                    Sobre la propiedad
                  </h2>
                  <div className="mt-5 max-w-2xl space-y-4 text-[1.02rem] leading-[1.75] text-ink-soft">
                    {property.description.split(/\n+/).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </section>
              )}

              {property.features.length > 0 && (
                <section aria-labelledby="amenidades" className="mt-14">
                  <h2 id="amenidades" className="display text-2xl text-ink">
                    Amenidades y servicios
                  </h2>
                  <ul className="mt-6 grid gap-x-8 border-t border-sand sm:grid-cols-2">
                    {property.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 border-b border-sand py-3.5 text-sm text-ink-soft"
                      >
                        <span aria-hidden="true" className="mt-0.5 text-clay">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside id="informes" className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-sand bg-bone">
                <div className="border-b border-sand px-6 py-5">
                  <h2 className="display text-xl text-ink">Solicita información</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Un asesor de {org.name} te contacta sin costo ni compromiso.
                  </p>
                </div>

                <div className="px-6 pb-6">
                  <ContactForm
                    propertyId={property.id}
                    propertySlug={property.slug}
                    propertyTitle={property.title}
                  />

                  {wa && (
                    <>
                      <p className="my-4 flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.12em] text-ink-faint">
                        <span aria-hidden="true" className="h-px flex-1 bg-sand" />
                        o
                        <span aria-hidden="true" className="h-px flex-1 bg-sand" />
                      </p>
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 border border-ink px-4 py-3 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-ink hover:text-white"
                        style={{ borderRadius: 'var(--radius)' }}
                      >
                        Escribir por WhatsApp
                      </a>
                    </>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {related.length > 0 && (
          <section className="bg-bone">
            <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-8">
                <div>
                  <p className="eyebrow text-clay-ink">También en la zona</p>
                  <h2 className="display mt-3 text-2xl sm:text-3xl">
                    Otras propiedades en {property.municipality}
                  </h2>
                </div>
                <Link
                  href={`/propiedades?alcaldia=${toSlug(property.municipality ?? "")}`}
                  className="group inline-flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  <span className="link-underline">Ver todas</span>
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </div>

              <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p, i) => (
                  <PropertyCard key={p.id} property={p} index={i} />
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    </>
  );
}

/**
 * Galería.
 *
 * Retícula asimétrica: la portada ocupa dos tercios y las secundarias se
 * apilan a su derecha. Una fila de miniaturas iguales no distingue la fachada
 * de la foto del baño; esta jerarquía sí. Solo la portada carga con prioridad.
 */
function Gallery({
  images,
  title,
}: {
  images: Array<{ url: string; alt: string }>;
  title: string;
}) {
  if (images.length === 0) return null;
  const [cover, ...rest] = images;
  // La portada ocupa 2x2 de una retícula de 3 columnas: solo caben dos más.
  const secondary = rest.slice(0, 2);

  return (
    <section aria-label={`Fotografías de ${title}`} className="relative">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid gap-2 sm:grid-cols-3 sm:grid-rows-2">
          <div className="relative aspect-[4/3] overflow-hidden bg-bone sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:min-h-[26rem]">
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(max-width: 640px) 100vw, 66vw"
              className="object-cover"
              priority
              unoptimized={cover.url.startsWith('data:')}
            />
          </div>

          {secondary.map((img, i) => (
            <div
              key={i}
              className="relative aspect-[4/3] overflow-hidden bg-bone"
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="33vw"
                className="object-cover"
                /* Todo lo que no es portada carga en diferido. */
                loading="lazy"
                unoptimized={img.url.startsWith('data:')}
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <p className="eyebrow mt-4 text-ink-mute tabular">
            {images.length} fotografías de la propiedad
          </p>
        )}
      </div>
    </section>
  );
}
