import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('pokers-theme');if(!t){t='pokers-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/pokers';
const BASE = process.env.NODE_ENV === 'production' ? '/pokers' : '';
const LOGO =
  process.env.NODE_ENV === 'production' ? '/pokers/logo.svg' : '/favicon.svg';

const NAV_LINKS = [{ label: 'App', href: '/app/' }];

const DESCRIPTION =
  'Evaluate Texas hold’em hands and estimate showdown equity with a deterministic 10,000-run Monte Carlo engine in Rust, CLI and WebAssembly.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/pokers/'),
  title: {
    default: 'pokers — Monte Carlo poker equity',
    template: '%s — pokers'
  },
  description: DESCRIPTION,
  keywords: [
    'poker',
    'Texas holdem',
    'equity calculator',
    'Monte Carlo simulation',
    'hand evaluator',
    'Rust',
    'WebAssembly',
    'CLI'
  ],
  authors: [{ name: 'hieudoan', url: 'https://github.com/hieudoanm/pokers' }],
  category: 'software',
  openGraph: {
    siteName: 'pokers',
    type: 'website',
    title: 'pokers — Monte Carlo poker equity',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/pokers/',
    images: ['/og/og.png']
  },
  twitter: { card: 'summary_large_image', images: ['/og/og.png'] },
  icons: {
    icon: [{ url: `${BASE}/favicon.svg`, type: 'image/svg+xml' }]
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'pokers',
      url: 'https://hieudoanm.github.io/pokers/',
      description: DESCRIPTION
    },
    {
      '@type': 'SoftwareApplication',
      name: 'pokers',
      applicationCategory: 'DeveloperApplication',
      description: DESCRIPTION,
      url: 'https://hieudoanm.github.io/pokers/',
      codeRepository: GITHUB,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    }
  ]
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="pokers-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}
  >
    <body className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="pokers"
        logoSrc={LOGO}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="pokers"
        tagline="Monte Carlo poker equity, locally"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
