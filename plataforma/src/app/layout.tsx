import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import { getCurrentOrganization, getSiteUrl, whatsappLink } from '@/lib/site';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';
import { formatPhone } from '@/lib/format';
import { JsonLd } from '@/components/JsonLd';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import './globals.css';

/**
 * Tipografía.
 *
 * Fraunces (serif variable) para titulares e Inter para la interfaz. Es la
 * decisión de diseño con más efecto por línea de código: el sitio anterior
 * usaba la fuente del sistema para todo, y una página sin voz tipográfica se
 * lee como una plantilla por mucho que se afine el resto.
 *
 * `next/font` descarga y autoaloja ambas en el build: no hay petición a
 * Google en tiempo de ejecución, no hay cookie de terceros y no hay salto de
 * maquetación al cargar.
 */
const display = Fraunces({
  subsets: ['latin'],
  // Fraunces es variable: estos ejes dan el corte de titular (opsz) y el
  // carácter del serif (SOFT, WONK). Sin pedirlos, la fuente se sirve con el
  // corte de texto y los titulares pierden presencia.
  axes: ['SOFT', 'WONK', 'opsz'],
  display: 'swap',
  variable: '--font-fraunces',
});

const sans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export async function generateMetadata(): Promise<Metadata> {
  const [org, siteUrl] = await Promise.all([getCurrentOrganization(), getSiteUrl()]);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${org.name} | Inmobiliaria en la CDMX`,
      // Toda página hija hereda la marca — el sitio actual no lo hace.
      template: `%s | ${org.name}`,
    },
    description:
      'Venta y renta de casas y departamentos en la Ciudad de México. ' +
      'Asesoría personalizada en Coyoacán, Benito Juárez, Xochimilco y Tlalpan.',
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'es_MX',
      siteName: org.name,
      url: siteUrl,
    },
    robots: { index: true, follow: true },
  };
}

/**
 * Viewport accesible: el sitio actual usa `maximum-scale=1, user-scalable=no`,
 * que impide hacer zoom. Es una barrera real para compradores mayores — un
 * segmento central en compra de vivienda. Aquí el zoom queda permitido.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#08203f',
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [org, siteUrl] = await Promise.all([getCurrentOrganization(), getSiteUrl()]);
  const wa = whatsappLink(org.whatsapp);

  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased">
        {/*
          Marca el documento como "con JavaScript" antes de pintar. Las
          animaciones de aparición solo ocultan contenido bajo esta clase, de
          modo que sin JavaScript la página se ve completa (ver globals.css).
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />

        <JsonLd data={organizationJsonLd(org, siteUrl)} />
        <JsonLd data={websiteJsonLd(org, siteUrl)} />

        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido
        </a>

        <SiteHeader
          name={org.name}
          phone={org.phone}
          phoneLabel={org.phone ? formatPhone(org.phone) : null}
        />

        <main id="contenido" className="flex-1">
          {children}
        </main>

        <SiteFooter org={org} />

        {/* Un solo canal de contacto flotante. El sitio actual encima dos. */}
        {wa && <WhatsAppButton href={wa} />}
      </body>
    </html>
  );
}
