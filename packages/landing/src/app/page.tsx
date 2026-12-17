import type { Metadata, NextPage } from 'next';
import Link from 'next/link';
import CTA from '@/components/molecules/CTA';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import SectionHead from '@/components/molecules/SectionHead';
import Terminal from '@/components/molecules/Terminal';
import {
  PiCards,
  PiCode,
  PiDiceFive,
  PiGauge,
  PiTerminalWindow,
  PiShootingStar
} from 'react-icons/pi';

export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

const GITHUB = 'https://github.com/hieudoanm/pokers';

const FEATURES: Feature[] = [
  {
    icon: PiDiceFive,
    title: '10,000-run Monte Carlo',
    body: 'Sample opponent hole cards and missing community cards to estimate win, tie, loss and expected pot share.'
  },
  {
    icon: PiCards,
    title: 'Seven-card evaluator',
    body: 'The same Rust engine evaluates every five-card combination from hold’em boards, including wheel straights and tie-breakers.'
  },
  {
    icon: PiGauge,
    title: 'Deterministic seeds',
    body: 'Pass a seed in the CLI or browser tool and every platform reproduces the same simulation stream.'
  },
  {
    icon: PiTerminalWindow,
    title: 'Scriptable CLI',
    body: 'Human-readable tables by default, structured JSON with --json for scripts, analysis notebooks and automation.'
  },
  {
    icon: PiCode,
    title: 'Rust core, thin edges',
    body: 'pokers-core owns cards, evaluation and simulation; pokers-cli and pokers-wasm are small adapters over it.'
  },
  {
    icon: PiShootingStar,
    title: 'Fully local',
    body: 'No servers, accounts or uploads. The browser calculator runs the Rust engine as WebAssembly on your device.'
  }
];

const HERO_LINES = [
  '$ pokers equity --hero As,Ah --iterations 10000 --seed 7',
  'Hero      : As Ah',
  'Board     : (random)',
  'Opponents : 1',
  'Iterations: 10000',
  'Seed      : 7',
  'Equity    : 84.80%',
  'Win       : 84.49% (8449)',
  'Tie       : 0.61% (61)',
  'Loss      : 14.90% (1490)'
];

const DEMO_TERMINALS: { caption: string; lines: string[] }[] = [
  {
    caption: 'Multiway equity',
    lines: [
      '$ pokers equity --hero As,Kh --board Qh,Jh,2c -o 3 -n 10000 --seed 11',
      'Hero      : As Kh',
      'Board     : Qh Jh 2c',
      'Opponents : 3',
      'Iterations: 10000',
      'Equity    : 36.05%',
      'Win       : 35.16% (3516)',
      'Tie       : 1.79% (179)',
      'Loss      : 63.05% (6305)'
    ]
  },
  {
    caption: 'Evaluate a seven-card hand',
    lines: [
      '$ pokers evaluate "As Ks Qs Js Ts 9c 8d"',
      'Category  : straight flush',
      'Tiebreaks : 14',
      'Score     : 6783750'
    ]
  },
  {
    caption: 'JSON output',
    lines: [
      '$ pokers equity --hero As,Ah -n 10000 --seed 7 --json',
      '{',
      '  "iterations": 10000,',
      '  "opponents": 1,',
      '  "seed": 7,',
      '  "equity": 84.795,',
      '  ...',
      '}'
    ]
  },
  {
    caption: 'Made-hand distribution',
    lines: [
      '  one pair         35.44% (3544)',
      '  two pair         40.26% (4026)',
      '  three of a kind  11.40% (1140)',
      '  straight          1.38% (138)',
      '  flush             1.83% (183)',
      '  full house        8.85% (885)'
    ]
  }
];

const INSTALL_LINES = [
  '$ cargo install --git https://github.com/hieudoanm/pokers pokers-cli',
  '    Installed package `pokers-cli v0.0.1`',
  '$ pokers equity --hero As,Ah --iterations 10000 --seed 7',
  'Equity    : 84.80%'
];

const HomePage: NextPage = () => (
  <main>
    <Hero
      title="Poker equity, simulated locally."
      description="A Rust Texas hold’em evaluator and Monte Carlo equity engine — as a small CLI and as WebAssembly in your browser."
      primary={{ label: 'Open simulator', href: '/app/equity/' }}
      secondary={{ label: 'See it in action', href: '#demo' }}
      stats={[
        { value: '10k', label: 'default simulations' },
        { value: '21', label: 'five-card boards checked' },
        { value: '0', label: 'network calls' }
      ]}
    >
      <Terminal lines={HERO_LINES} />
    </Hero>

    <Features
      title="A poker engine with sharp edges removed."
      description="Cards, evaluation and Monte Carlo sampling live in one tested Rust core; the CLI and browser app are thin adapters."
      features={FEATURES}
    />

    <section id="demo" className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="See it in action"
          description="Real CLI shapes and seeded output — equity, made hands, hand evaluation and JSON."
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {DEMO_TERMINALS.map((terminal) => (
            <Terminal key={terminal.caption} lines={terminal.lines} />
          ))}
        </div>
      </div>
    </section>

    <section className="py-20">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">
            Browser simulator
          </p>
          <h2 className="text-base-content m-0 mt-2 text-3xl font-bold tracking-tight text-balance">
            The same engine, compiled to WebAssembly.
          </h2>
          <p className="text-base-content/60 mt-4 text-lg">
            Enter hero cards, an optional flop/turn/river, opponent count and a
            seed. The landing page calls <code>pokers-core</code> through{' '}
            <code>@pokers/wasm</code> — no card data leaves your browser.
          </p>
          <Link href="/app/equity/" className="btn btn-primary mt-6">
            Run 10,000 simulations
          </Link>
        </div>
        <Terminal lines={HERO_LINES} />
      </div>
    </section>

    <section id="install" className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-3xl px-5">
        <SectionHead
          title="Install from source"
          description="One crate, one binary — no runtime dependencies beyond Cargo."
        />
        <Terminal lines={INSTALL_LINES} />
        <p className="text-base-content/60 mt-6 text-center text-sm">
          Prefer a checkout? Clone and build:{' '}
          <code className="bg-base-300 rounded px-1.5 py-0.5 font-mono text-xs">
            git clone https://github.com/hieudoanm/pokers && cd pokers && cargo
            build --release
          </code>{' '}
          — the binary lands in{' '}
          <code className="bg-base-300 rounded px-1.5 py-0.5 font-mono text-xs">
            target/release/pokers
          </code>
          . See the{' '}
          <a
            href={`${GITHUB}#readme`}
            target="_blank"
            rel="noreferrer"
            className="text-primary font-semibold"
          >
            README
          </a>{' '}
          for details.
        </p>
      </div>
    </section>

    <CTA
      title="Ready to run the board?"
      description="Estimate Texas hold’em equity with a deterministic Rust Monte Carlo engine — in the terminal or in your browser."
      primary={{ label: 'Open simulator', href: '/app/equity/' }}
      secondary={{ label: 'View on GitHub', href: GITHUB, external: true }}
    />
  </main>
);

export default HomePage;
