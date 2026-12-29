import init from '@open-pokers/wasm';

export interface HandCategoryCount {
  category: string;
  count: number;
  rate: number;
}

export interface EquityResult {
  iterations: number;
  opponents: number;
  seed: number;
  hero: string[];
  board: string[];
  wins: number;
  ties: number;
  losses: number;
  win_rate: number;
  tie_rate: number;
  loss_rate: number;
  equity: number;
  hand_categories: HandCategoryCount[];
}

export interface EvaluationResult {
  category: string;
  tiebreakers: number[];
  score: number;
}

let wasmReady: Promise<unknown> | null = null;
export const ensureWasm = (): Promise<unknown> => {
  if (!wasmReady) wasmReady = init();
  return wasmReady;
};

export const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};

export const parseWasm = <T>(raw: unknown): T | null =>
  raw === null || raw === undefined ? null : (JSON.parse(raw as string) as T);

export const formatPercent = (value: number): string => `${value.toFixed(2)}%`;

export const categoryLabel = (category: string): string =>
  category.replaceAll('_', ' ');

export const cardTokens = (value: string): string[] =>
  value
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
