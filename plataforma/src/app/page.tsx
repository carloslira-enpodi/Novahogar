import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getCurrentOrganization } from '@/lib/site';
import {
  getFeaturedProperties,
  listMunicipalities,
} from '@/lib/repositories/properties';
import { PropertyCard } from '@/components/PropertyCard';
import { SearchBar } from '@/components/SearchBar';
import { Reveal } from '@/components/Reveal';
import { Icon } from '@/components/Icons';
import { formatArea } from '@/lib/format';
import { operationLabel, primaryOperation, zoneLabel } from '@/lib/types';

export const revalidate = 900; // ISR: 15 minutos, alineado con la sincronización

export async function generateMetadata(): Promise<Metadata> {
  const org = await getCurrentOrganization();
  return {
    title: `${org.name} | Venta y renta de casas y departamentos en CDMX`,
    description:
      'Inmobiliaria en la Ciudad de México. Casas y departamentos en venta y ' +
      'renta en Coyoacán, Benito Juárez, Xochimilco, Tlalpan e Iztapalapa. ' +
      'Asesoría personalizada en todo el proceso.',
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const org = await getCurrentOrganization();
  const [properties, municipalities] = await Promise.all([
    getFeaturedProperties(org.id, 10),
    listMunicipalities(org.id),
  ]);

  /*
   * La primera propiedad se lleva la portada; el resto va a la rejilla. Así la
   * página abre con un inmueble concreto en lugar de una fotografía de banco:
   * el portal existe para destacar propiedades de Nova Hogar, no para ilustrar
   * la idea de "casa".
   */
  const [cover, ...rest] = properties;
  const totalInventory = municipalities.reduce((sum, m) => sum + m.count, 0);

  return (
    <>
      {cover ? <Hero property={cover} municipalities={municipalities} /> : null}

      {!cover && (
        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <h1 className="display text-4xl">
            Venta y renta de casas y departamentos en la Ciudad de México
          </h1>
          <p className="mt-4 max-w-2xl text-ink-soft">
            No hay propiedades publicadas por el momento.
          </p>
        </section>
      )}

      <StatBand
        inventory={totalInventory}
        zones={municipalities.length}
      />

      {/* PORTAFOLIO */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-sand pb-8">
            <div>
              <p className="eyebrow text-clay-ink">Portafolio</p>
              <h2 className="display mt-3 max-w-xl text-3xl leading-[1.15] sm:text-[2.6rem]">
                Propiedades seleccionadas en la zona sur
              </h2>
            </div>
            <Link
              href="/propiedades"
              className="group inline-flex items-center gap-2 pb-1 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink"
            >
              <span className="link-underline">Ver el inventario completo</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </Reveal>

        {rest.length > 0 && (
          <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((property, i) => (
              <Reveal
                key={property.id}
                delay={Math.min(i, 5) * 70}
                className={i === 0 ? "sm:col-span-2" : ""}
              >
                <PropertyCard
                  property={property}
                  priority={i < 2}
                  featured={i === 0}
                  index={i}
                />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {municipalities.length > 0 && <ZoneIndex municipalities={municipalities} />}

      <Process />
    </>
  );
}

/**
 * Portada.
 *
 * La fotografía del inmueble destacado llega al borde superior de la pantalla
 * —la cabecera se monta encima en transparente— y el buscador queda a caballo
 * del borde inferior. El H1 conserva la frase completa con las palabras por
 * las que se busca; lo que cambia es la tipografía, no el texto: el sitio
 * actual tiene el H1 VACÍO en su página más importante.
 */
function Hero({
  property,
  municipalities,
}: {
  property: Awaited<ReturnType<typeof getFeaturedProperties>>[number];
  municipalities: Array<{ name: string; slug: string }>;
}) {
  const image = property.images[0];
  const operation = primaryOperation(property);
  const zone = zoneLabel(property);
  const area = formatArea(property.constructionSize) ?? formatArea(property.lotSize);

  return (
    <section className="relative -mt-20">
      <div className="relative min-h-[38rem] overflow-hidden bg-navy-deep lg:min-h-[44rem]">
        {image && (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="100vw"
            priority
            className="object-cover"
            unoptimized={image.url.startsWith('data:')}
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-navy-deep/92 via-navy-deep/70 to-navy-deep/35"
        />

        <div className="relative mx-auto flex min-h-[38rem] max-w-7xl flex-col justify-end px-5 pb-36 pt-32 sm:px-8 lg:min-h-[44rem] lg:pb-40">
          <p className="eyebrow text-white/70">
            Bienes Raíces · Ciudad de México
          </p>

          <h1 className="display mt-6 max-w-4xl text-[2.1rem] leading-[1.08] text-white sm:text-5xl lg:text-[3.75rem]">
            Venta y renta de casas y departamentos
            <span className="block font-normal italic text-white/90">
              en la Ciudad de México
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Más que casas, son historias. Asesoría personalizada en Coyoacán,
            Benito Juárez, Xochimilco, Tlalpan e Iztapalapa.
          </p>

          {/* Referencia al inmueble de la portada: la foto es de una propiedad
              real del portafolio y debe poder visitarse desde aquí. */}
          <Link
            href={`/propiedades/${property.slug}`}
            className="group mt-10 inline-flex max-w-md items-center gap-4 border border-white/25 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:border-white/60"
            style={{ borderRadius: 'var(--radius)' }}
          >
            <span className="flex flex-col text-left">
              <span className="eyebrow text-clay">
                {operation ? operationLabel(operation.type) : 'En portafolio'}
              </span>
              <span className="mt-1.5 line-clamp-1 text-sm font-medium text-white">
                {property.title}
              </span>
              <span className="mt-1 flex items-center gap-3 text-xs text-white/60">
                {zone && <span>{zone}</span>}
                {area && (
                  <span className="flex items-center gap-1 tabular">
                    <Icon name="area" className="h-3 w-3" />
                    {area}
                  </span>
                )}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="ml-auto text-white transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Buscador a caballo del borde: ancla la portada a la acción siguiente. */}
      <div className="mx-auto -mt-14 max-w-5xl px-5 sm:px-8">
        <SearchBar municipalities={municipalities} />
      </div>
    </section>
  );
}

/** Franja de cifras: solo datos derivados del inventario, nada inventado. */
function StatBand({ inventory, zones }: { inventory: number; zones: number }) {
  const items = [
    { value: String(inventory), label: 'Propiedades en portafolio' },
    { value: String(zones), label: 'Alcaldías y municipios' },
    { value: 'Sin costo', label: 'Avalúo comparativo de mercado' },
  ];

  return (
    <section className="border-y border-sand bg-bone">
      <dl className="mx-auto grid max-w-7xl divide-y divide-sand px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
        {items.map((item) => (
          <div key={item.label} className="py-8 sm:px-8 sm:first:pl-0 sm:last:pr-0">
            <dt className="eyebrow text-ink-mute">{item.label}</dt>
            <dd className="display mt-2 text-3xl text-navy tabular">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * Índice de zonas.
 *
 * Un índice tipográfico en lugar de una fila de pastillas: cada alcaldía es
 * una landing indexable propia ("casas en venta en Coyoacán"), y presentarlas
 * como renglones de un índice les da el peso que tienen en la estrategia de
 * búsqueda. El sitio actual no tiene ninguna de estas páginas.
 */
function ZoneIndex({
  municipalities,
}: {
  municipalities: Array<{ name: string; slug: string; count: number }>;
}) {
  return (
    <section className="border-t border-sand bg-bone">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <p className="eyebrow text-clay-ink">Dónde operamos</p>
          <h2 className="display mt-3 max-w-2xl text-3xl leading-[1.15] sm:text-[2.6rem]">
            Busca por alcaldía
          </h2>
        </Reveal>

        <Reveal>
          <ul className="mt-10 border-t border-sand">
            {municipalities.map((m, i) => (
              <li key={m.slug} className="border-b border-sand">
                <Link
                  href={`/venta/${m.slug}`}
                  className="group flex items-center gap-5 py-6 transition-colors hover:bg-paper sm:gap-8 sm:px-4"
                >
                  <span className="eyebrow w-8 shrink-0 text-ink-faint tabular">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="display text-xl transition-transform duration-500 group-hover:translate-x-1.5 sm:text-2xl">
                    {m.name}
                  </span>
                  <span className="ml-auto flex items-center gap-5">
                    <span className="text-sm text-ink-mute tabular">
                      {m.count} {m.count === 1 ? 'propiedad' : 'propiedades'}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-clay transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/** Proceso en tres actos. Numerales grandes: ordenan sin necesitar iconos. */
function Process() {
  const steps = [
    {
      title: 'Acompañamiento completo',
      body:
        'Avalúo, documentación, gestión de crédito y escrituración. Un asesor ' +
        'responsable del expediente de principio a fin, no un conmutador.',
    },
    {
      title: 'Difusión donde se busca',
      body:
        'Fotografía profesional y publicación en los principales portales ' +
        'inmobiliarios del país, además de nuestra red de colaboradores.',
    },
    {
      title: 'Experiencia en la zona sur',
      body:
        'Más de una década operando en Coyoacán, Benito Juárez, Xochimilco y ' +
        'Tlalpan. Conocemos el precio real de cada calle.',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <Reveal>
        <p className="eyebrow text-clay-ink">Cómo trabajamos</p>
        <h2 className="display mt-3 max-w-2xl text-3xl leading-[1.15] sm:text-[2.6rem]">
          Una inmobiliaria, no un portal de anuncios
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
        {steps.map((step, i) => (
          <Reveal key={step.title} delay={i * 90}>
            <div className="border-t border-ink pt-6">
              <span className="display block text-4xl text-clay tabular">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="display mt-4 text-xl text-ink">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
