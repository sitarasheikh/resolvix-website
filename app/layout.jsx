import './globals.css';
import './scenes.css';
import './scenes-advanced.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE, localBusinessSchema } from '@/lib/site';

const heading = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-heading', display: 'swap', weight: ['500', '600', '700', '800'] });

export const metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: 'Resolvix AI',
  authors: [{ name: 'Resolvix AI', url: SITE.url }],
  creator: 'Resolvix AI',
  publisher: 'Resolvix AI',
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/images/favicon-32.png', sizes: '32x32', type: 'image/png' }, { url: '/images/favicon-16.png', sizes: '16x16', type: 'image/png' }],
    apple: '/images/apple-touch-icon.png',
  },
  // [MISSING] Search Console verification (if you verify by HTML tag): add { verification: { google: 'YOUR_TOKEN' } }
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#07182c' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={heading.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
        {/* [MISSING] GA4 / GTM / Meta Pixel: add the scripts here once you have the IDs */}
      </body>
    </html>
  );
}
