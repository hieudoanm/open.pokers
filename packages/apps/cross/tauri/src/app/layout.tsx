import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';

import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('pokers-theme');if(!t){t='pokers-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'pokers',
  description:
    'Monte Carlo poker equity — Texas hold’em hand evaluation and showdown equity, powered by the pokers-core Rust engine compiled to WebAssembly.'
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
      {children}
    </body>
  </html>
);

export default RootLayout;
