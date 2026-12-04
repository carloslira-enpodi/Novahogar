/**
 * Página institucional.
 *
 * El sitio actual tiene este contenido como IMAGEN ("10 razones para elegir
 * Novahogar") en dos páginas casi duplicadas de ~870 caracteres cada una, de
 * los cuales casi todo es menú y pie. Para Google están vacías.
 * Aquí el mismo contenido va en texto real.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentOrganization } from '@/lib/site';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Quiénes somos',
  description:
    'Más de una década acompañando a familias en la compra, venta y renta de ' +
    'inmuebles en la Ciudad de México. Conoce cómo trabajamos.',
  alternates: { canonical: '/nosotros' },
};

const REASONS = [
  {
    title: 'Valuación con sustento',
    body: 'Determinamos el precio con un análisis comparativo de mercado de la zona, no con una estimación al tanteo. Un precio mal puesto es la causa número uno de que una propiedad no se venda.',
  },
  {
    title: 'Difusión en los portales que importan',
    body: 'Publicamos en los principales portales inmobiliarios del país, además de nuestro propio sitio y redes sociales.',
  },
  {
    title: 'Fotografía profesional',
    body: 'La primera visita ocurre en pantalla. Cuidamos que tu propiedad se vea como merece antes de que alguien decida agendar.',
  },
  {
    title: 'Filtro de prospectos',
    body: 'Calificamos a quien pregunta antes de agendar una visita. Tu tiempo y tu privacidad valen.',
  },
  {
    title: 'Gestión de crédito',
    body: 'Acompañamos trámites de Infonavit, Fovissste y crédito bancario, incluida la documentación que suele atorar las operaciones.',
  },
  {
    title: 'Acompañamiento legal',
    body: 'Revisión de documentación, contrato y seguimiento hasta la firma ante notario.',
  },
  {
    title: 'Red de colaboración',
    body: 'Trabajamos con otras agencias de la zona, lo que amplía el alcance de cada propiedad en exclusiva.',
  },
  {
    title: 'Comunicación constante',
    body: 'Reportes de actividad: cuántas personas vieron tu propiedad, cuántas preguntaron y qué dijeron.',
  },
];

export default async function AboutPage() {
  const org = await getCurrentOrganization();

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Quiénes somos' }]}
        eyebrow="Nosotros"
        title="Más que casas, son historias"
        lede={
          <p>
            {org.name} es una inmobiliaria con operación concentrada en la zona
            sur, centro y oriente de la Ciudad de México: Coyoacán, Benito
            Juárez, Xochimilco, Tlalpan, Iztapalapa y Venustiano Carranza.
          </p>
        }
      />

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          {/*
            La frase de marca como cita a tamaño de titular. En el sitio actual
            está incrustada en una imagen, donde ni se busca ni se lee.
          */}
          <Reveal>
            <blockquote className="border-t-2 border-ink pt-8">
              <p className="display text-[1.8rem] font-normal italic leading-[1.25] text-ink sm:text-[2.2rem]">
                Detrás de cada operación hay una familia que cambia de etapa.
              </p>
              <footer className="eyebrow mt-6 text-ink-mute">
                {org.name}
              </footer>
            </blockquote>
          </Reveal>

          <Reveal delay={120}>
            <div className="space-y-5 text-[1.05rem] leading-[1.75] text-ink-soft">
              <p>
                Esa idea resume cómo entendemos el trabajo. Por eso acompañamos
                el proceso completo —avalúo, documentación, crédito y
                escrituración— y no solo la parte de mostrar el inmueble.
              </p>
              <p>
                Operamos con una red de colaboradores en la zona, lo que amplía
                el alcance de cada propiedad en exclusiva sin diluir la
                responsabilidad: siempre hay un asesor a cargo del expediente.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-sand bg-bone">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <Reveal>
            <p className="eyebrow text-clay-ink">Por qué elegirnos</p>
            <h2 className="display mt-3 max-w-2xl text-3xl leading-[1.15] sm:text-[2.4rem]">
              Ocho razones, todas verificables
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-x-12 sm:grid-cols-2">
            {REASONS.map((reason, i) => (
              <Reveal key={reason.title} delay={Math.min(i, 5) * 60}>
                <div className="flex gap-5 border-t border-sand py-7">
                  <span className="display shrink-0 text-xl text-clay tabular">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="display text-lg text-ink">{reason.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {reason.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 border border-sand p-10 sm:flex-row sm:items-center sm:p-14">
          <div>
            <h2 className="display max-w-lg text-2xl leading-snug sm:text-3xl">
              ¿Quieres vender o rentar tu propiedad?
            </h2>
            <p className="mt-3 text-ink-soft">
              Agenda una valuación sin costo ni compromiso.
            </p>
          </div>
          <Link
            href="/contacto"
            className="shrink-0 bg-clay px-7 py-4 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-clay-ink"
            style={{ borderRadius: 'var(--radius)' }}
          >
            Contactar a un asesor
          </Link>
        </div>
      </section>
    </>
  );
}
