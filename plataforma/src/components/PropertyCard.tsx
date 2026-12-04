import Image from 'next/image';
import Link from 'next/link';
import { formatArea } from '@/lib/format';
import { PRICE_CTA } from '@/lib/display';
import { Icon, type IconName } from './Icons';
import { operationLabel, primaryOperation, zoneLabel, type Property } from '@/lib/types';

/**
 * Tarjeta de propiedad.
 *
 * Sin precio por decisión de producto (ver lib/display.ts). El peso visual lo
 * llevan la fotografía y los atributos del inmueble, que es lo que distingue
 * una propiedad de otra cuando no hay cifra que comparar.
 *
 * Dos variantes:
 *
 * - `featured`: la imagen ocupa todo el bloque y el texto va encima. Se usa
 *   una sola vez por rejilla. Su función es romper la cuadrícula: una retícula
 *   de piezas idénticas se lee como catálogo, no como portafolio.
 *
 * - normal: fotografía en vertical 4:5 y texto debajo, como una lámina de
 *   catálogo editorial. El formato vertical favorece la arquitectura y deja
 *   caber más altura de fachada que un 4:3.
 */
export function PropertyCard({
  property,
  priority = false,
  featured = false,
  index,
}: {
  property: Property;
  priority?: boolean;
  featured?: boolean;
  /** Folio editorial ("01", "02"…). Ordena la lectura de la rejilla. */
  index?: number;
  }) {
  const operation = primaryOperation(property);
  const cover = property.images[0];
  const zone = zoneLabel(property);
  const specs = buildSpecs(property);
  const folio = index === undefined ? null : String(index + 1).padStart(2, '0');

  if (featured) {
    return (
      <article className="group relative h-full sm:col-span-2">
        <Link href={`/propiedades/${property.slug}`} className="block h-full">
          <div className="relative h-full min-h-[21rem] overflow-hidden bg-bone">
            {cover && (
              <Image
                src={cover.url}
                alt={cover.alt}
                fill
                sizes="(max-width: 640px) 100vw, 66vw"
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                priority={priority}
                unoptimized={cover.url.startsWith('data:')}
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/25 to-transparent"
            />

            <div className="absolute left-5 top-5 flex items-center gap-2">
              <span className="eyebrow bg-clay px-3 py-1.5 text-white">Destacada</span>
              {operation && (
                <span className="eyebrow border border-white/40 px-3 py-1.5 text-white backdrop-blur-sm">
                  {operationLabel(operation.type)}
                </span>
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              {zone && <p className="eyebrow text-white/70">{zone}</p>}
              <h3 className="display mt-3 max-w-xl text-2xl leading-[1.15] text-white sm:text-[2rem]">
                {property.title}
              </h3>

              {specs.length > 0 && (
                <ul className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/85">
                  {specs.map((spec) => (
                    <li key={spec.label} className="flex items-center gap-2">
                      <Icon name={spec.icon} className="h-4 w-4 opacity-70" />
                      {spec.label}
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-6 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white">
                {PRICE_CTA}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </p>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group">
      <Link href={`/propiedades/${property.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-bone">
          {cover ? (
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
              priority={priority}
              loading={priority ? undefined : 'lazy'}
              unoptimized={cover.url.startsWith('data:')}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-ink-mute">
              Sin fotografía
            </div>
          )}

          {operation && (
            <span className="eyebrow absolute left-4 top-4 bg-paper/95 px-3 py-1.5 text-navy backdrop-blur-sm">
              {operationLabel(operation.type)}
            </span>
          )}

          {property.images.length > 1 && (
            <span className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-navy-deep/70 px-2.5 py-1 text-[0.7rem] font-medium text-white tabular backdrop-blur-sm">
              <Icon name="area" className="h-3 w-3 opacity-70" />
              {property.images.length}
            </span>
          )}
        </div>

        <div className="pt-5">
          <p className="eyebrow flex items-center gap-2 text-ink-mute">
            {folio && (
              <>
                <span className="tabular text-clay-ink">{folio}</span>
                <span aria-hidden="true" className="h-px w-4 bg-sand" />
              </>
            )}
            <span className="truncate">{zone || property.propertyType}</span>
          </p>

          <h3 className="display mt-2 text-[1.15rem] leading-snug text-ink">
            <span className="link-underline">{property.title}</span>
          </h3>

          {specs.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-sand pt-4 text-[0.8rem] text-ink-soft">
              {specs.map((spec) => (
                <li key={spec.label} className="flex items-center gap-1.5">
                  <Icon name={spec.icon} className="h-4 w-4 text-ink-faint" />
                  <span className="tabular">{spec.label}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-clay-ink">
            {PRICE_CTA}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </p>
        </div>
      </Link>
    </article>
  );
}

/**
 * Atributos del inmueble. Sin precio, esta franja es el principal criterio de
 * comparación entre tarjetas, así que se muestra siempre que haya datos.
 *
 * Las abreviaturas ("3 rec.", "2 baños") mantienen la franja en un renglón
 * incluso en la columna más estrecha; el icono aporta el significado.
 */
function buildSpecs(property: Property): Array<{ icon: IconName; label: string }> {
  const specs: Array<{ icon: IconName; label: string }> = [];

  if (property.bedrooms) specs.push({ icon: 'bed', label: `${property.bedrooms} rec.` });
  if (property.bathrooms) specs.push({ icon: 'bath', label: `${property.bathrooms} baños` });
  if (property.parkingSpaces) specs.push({ icon: 'car', label: `${property.parkingSpaces} autos` });

  const construction = formatArea(property.constructionSize);
  if (construction) specs.push({ icon: 'area', label: construction });
  else {
    const lot = formatArea(property.lotSize);
    if (lot) specs.push({ icon: 'lot', label: lot });
  }

  return specs;
}
