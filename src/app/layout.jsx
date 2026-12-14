import '../styles/global.css';
import '../index.css';
import '../styles/account.css';
import '../styles/experience.css';
import '../styles/community.css';
import '../styles/typography.css';
import '../styles/content-icons.css';
import '../styles/navigation.css';
import localFont from 'next/font/local';
import { ClientProviders } from './ClientProviders';
import {AUTH_RETURN_BOOTSTRAP} from '../services/authReturn.mjs';

const gabarito = localFont({
  src: [
    {
      path: '../fonts/Gabarito-Variable.woff2',
      weight: '400 900',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-gabarito',
  fallback: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
});

export const viewport = {
  themeColor: '#0c0d1e',
};

export const metadata = {
  metadataBase: new URL('https://www.musiclub.org'),
  title: {
    default: 'Musiclub - Reviews From & For Music Lovers',
    template: '%s | Musiclub',
  },
  description:
    'Descubre, califica y reseña álbumes, EPs y canciones en Musiclub. Únete a la comunidad de melómanos para explorar rankings globales, recomendaciones personalizadas, análisis detallados pista por pista y el pool musical semanal.',
  keywords: [
    'musica',
    'albumes',
    'reviews',
    'calificaciones',
    'club de musica',
    'reseñas musicales',
    'spotify',
    'musicbrainz',
    'canciones',
    'rankings',
    'discografia',
  ],
  other: { 'google-adsense-account': 'ca-pub-3995824345173266' },
  verification: {
    google: '0pLiSU5HTFvlbKZcVEg8qnt2O6lQsCFt-t5IFgTlwK8',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/musiclub_logo_corchea.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/musiclub_logo_corchea.png',
  },
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: 'https://www.musiclub.org',
    siteName: 'Musiclub',
    title: 'Musiclub - Reviews From & For Music Lovers',
    description:
      'Descubre, califica y reseña álbumes, EPs y canciones en Musiclub. Únete a la comunidad de melómanos para explorar rankings globales, recomendaciones personalizadas y el pool musical semanal.',
    images: [
      {
        url: 'https://www.musiclub.org/musiclub_logo_corchea.png',
        width: 1200,
        height: 630,
        alt: 'Musiclub',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Musiclub - Reviews From & For Music Lovers',
    description:
      'Descubre, califica y reseña álbumes, EPs y canciones en Musiclub. Únete a la comunidad de melómanos para explorar rankings globales y recomendaciones personalizadas.',
    images: ['https://www.musiclub.org/musiclub_logo_corchea.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={gabarito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html:AUTH_RETURN_BOOTSTRAP}} />
        <link rel="preconnect" href="https://i.scdn.co" />
      </head>
      <body className={`${gabarito.className} bg-[#0a0a12] text-white antialiased min-h-screen font-sans`}>
        <div id="musiclub-auth-return-status" role="status" aria-live="polite">
          <img src="/musiclub_logo_corchea.png" alt="" width="64" height="64" />
          <p>Volviendo a tu página…</p>
        </div>
        <div data-musiclub-app=""><ClientProviders>{children}</ClientProviders></div>
      </body>
    </html>
  );
}
