import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentOrganization, getSiteUrl } from '@/lib/site';
import { listProperties, listMunicipalities } from '@/lib/repositories/properties';
import { PropertyCard } from '@/components/PropertyCard';
import { PageHeader } from '@/components/PageHeader';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo/jsonld';
import { PROPERTY_TYPES, SORT_OPTIONS } from '@/lib/constants';
import type { OperationType, PropertyFilters } from '@/lib/types';

export const revalidate = 900;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function parseFilters(params: Record<string, string | string[] | undefined>): PropertyFilters {
  const one = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };
  const num = (key: string) => {
    const v = Number(one(key));
    return Number.isFinite(v) && v > 0 ? v : undefined;
  };

  const operation = one('operacion');
  const sort = one('orden');

  return {
    operation:
      operation === 'sale' || operation === 'rental' || operation === 'temporary_rental'
        ? (operation as OperationType)
        : undefined,
    propertyType: one('tipo') || undefined,
    municipality: one('alcaldia') || undefined,
    // Sin filtros de precio: el portal no muestra precios (lib/display.ts).
    minBedrooms: num('recamaras'),
    minBathrooms: num('banos'),
    minArea: num('superficie'),
    search: one('q') || undefined,
    sort: sort === 'area-desc' || sort === 'bedrooms-desc' ? sort : 'recent',
    page: num('pagina') ?? 1,
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const isRental = filters.operation === 'rental';
  const action = isRental ? 'Renta' : 'Venta';

  const title = filters.propertyType
    ? `${action} de ${filters.propertyType.toLowerCase()}s en la CDMX`
    : `${action} de casas y departamentos en la CDMX`;

  // Cualquier combinación de filtros queda fuera del índice y el canonical
  // apunta a la página limpia: así no se generan miles de duplicados.
  const isFiltered = Boolean(
    filters.propertyType || filters.municipality || filters.minBedrooms ||
    filters.minBathrooms || filters.minArea || filters.search ||
    (filters.page ?? 1) > 1,
  );

  return {
    title,
    description:
      'Explora el inventario completo de propiedades en venta y renta en la ' +
      'Ciudad de México. Filtra por zona, tipo, superficie y número de recámaras.',
    alternates: { canonical: '/propiedades' },
    robots: isFiltered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);

  const org = await getCurrentOrganization();
  const siteUrl = await getSiteUrl();

  const [result, municipalities] = await Promise.all([
    listProperties(org.id, filters),
    listMunicipalities(org.id),
  ]);

  const heading =
    filters.operation === 'rental'
      ? 'Casas y departamentos en renta en la CDMX'
      : 'Casas y departamentos en venta en la CDMX';

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Inicio', url: siteUrl },
          { name: 'Propiedades', url: `${siteUrl}/propiedades` },
        ])}
      />
      <JsonLd data={itemListJsonLd(result.items, siteUrl)} />

      <PageHeader
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Propiedades' }]}
        eyebrow="Portafolio"
        title={heading}
        lede={
          result.total === 0
            ? 'No encontramos propiedades con esos criterios.'
            : `${result.total} ${
                result.total === 1 ? 'propiedad disponible' : 'propiedades disponibles'
              } con asesoría completa de principio a fin.`
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[270px_1fr] lg:gap-14">
          <FilterPanel municipalities={municipalities} filters={filters} />

          <div>
            {result.items.length === 0 ? (
              <div className="border border-sand bg-bone p-14 text-center">
                <p className="display text-xl text-ink">Sin resultados</p>
                <p className="mt-3 text-sm text-ink-soft">
                  Ajusta los filtros o{' '}
                  <Link href="/propiedades" className="font-semibold text-clay-ink underline">
                    ve todas las propiedades
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                  {result.items.map((property, i) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      priority={i < 3}
                      index={i}
                    />
                  ))}
                </div>

                <Pagination
                  page={result.page}
                  totalPages={result.totalPages}
                  params={params}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function FilterPanel({
  municipalities,
  filters,
}: {
  municipalities: Array<{ name: string; slug: string; count: number }>;
  filters: PropertyFilters;
}) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      {/* GET, sin JavaScript: URLs compartibles y funciona si el JS falla. */}
      <form
        method="get"
        action="/propiedades"
        className="border border-sand bg-bone"
      >
        <h2 className="eyebrow border-b border-sand px-5 py-4 text-ink">
          Refinar búsqueda
        </h2>

        <div className="divide-y divide-sand">
          <Field label="Operación" htmlFor="f-operacion">
            <Select id="f-operacion" name="operacion" defaultValue={filters.operation ?? ''}>
              <option value="">Venta y renta</option>
              <option value="sale">En venta</option>
              <option value="rental">En renta</option>
            </Select>
          </Field>

          <Field label="Tipo" htmlFor="f-tipo">
            <Select id="f-tipo" name="tipo" defaultValue={filters.propertyType ?? ''}>
              <option value="">Todos</option>
              {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>

          <Field label="Zona" htmlFor="f-alcaldia">
            <Select id="f-alcaldia" name="alcaldia" defaultValue={filters.municipality ?? ''}>
              <option value="">Toda la CDMX</option>
              {municipalities.map((m) => (
                <option key={m.slug} value={m.slug}>{m.name} ({m.count})</option>
              ))}
            </Select>
          </Field>

          <Field label="Recámaras (mínimo)" htmlFor="f-recamaras">
            <Select id="f-recamaras" name="recamaras" defaultValue={String(filters.minBedrooms ?? '')}>
              <option value="">Cualquiera</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} o más</option>)}
            </Select>
          </Field>

          <Field label="Baños (mínimo)" htmlFor="f-banos">
            <Select id="f-banos" name="banos" defaultValue={String(filters.minBathrooms ?? '')}>
              <option value="">Cualquiera</option>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} o más</option>)}
            </Select>
          </Field>

          {/* Superficie sustituye al filtro de precio como criterio cuantitativo. */}
          <Field label="Superficie mínima (m²)" htmlFor="f-superficie">
            <input
              id="f-superficie"
              name="superficie"
              type="number"
              min="0"
              step="10"
              defaultValue={filters.minArea ?? ''}
              placeholder="Cualquiera"
              className="w-full appearance-none bg-transparent text-[0.95rem] font-medium text-ink placeholder:font-normal placeholder:text-ink-faint focus:outline-none"
            />
          </Field>

          <Field label="Ordenar por" htmlFor="f-orden">
            <Select id="f-orden" name="orden" defaultValue={filters.sort ?? 'recent'}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </Field>
        </div>

        <div className="flex gap-2 border-t border-sand p-4">
          <button
            type="submit"
            className="flex-1 bg-navy px-4 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-navy-deep"
            style={{ borderRadius: 'var(--radius)' }}
          >
            Aplicar
          </button>
          <Link
            href="/propiedades"
            className="border border-sand bg-paper px-4 py-3 text-[0.78rem] font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
            style={{ borderRadius: 'var(--radius)' }}
          >
            Limpiar
          </Link>
        </div>
      </form>
    </aside>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-5 py-4">
      <label htmlFor={htmlFor} className="eyebrow block text-ink-mute">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Select({
  id,
  name,
  defaultValue,
  children,
}: {
  id: string;
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        defaultValue={defaultValue}
        className="w-full appearance-none bg-transparent pr-7 text-[0.95rem] font-medium text-ink focus:outline-none"
      >
        {children}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-ink-mute"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  params,
}: {
  page: number;
  totalPages: number;
  params: Record<string, string | string[] | undefined>;
}) {
  if (totalPages <= 1) return null;

  const buildUrl = (target: number) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === 'pagina' || value === undefined) continue;
      sp.set(key, Array.isArray(value) ? value[0] : value);
    }
    if (target > 1) sp.set('pagina', String(target));
    const qs = sp.toString();
    return `/propiedades${qs ? `?${qs}` : ''}`;
  };

  return (
    <nav
      aria-label="Paginación"
      className="mt-16 flex items-center justify-between border-t border-sand pt-8"
    >
      {page > 1 ? (
        <Link href={buildUrl(page - 1)} rel="prev" className={pageLinkClass}>
          <span aria-hidden="true">←</span> Anterior
        </Link>
      ) : (
        <span />
      )}

      <span className="eyebrow text-ink-mute tabular">
        Página {page} de {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={buildUrl(page + 1)} rel="next" className={pageLinkClass}>
          Siguiente <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

const pageLinkClass =
  'inline-flex items-center gap-2 border border-sand px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink hover:bg-bone';
