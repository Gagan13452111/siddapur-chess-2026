import Papa from 'papaparse';
import { TOURNAMENT } from '../data/tournament';

export interface PlayerRecord {
  rank: number;
  name: string;
  fideId: string;
  points: string;
  totalRounds: number;
}

interface RawCsvRow {
  Rank?: string;
  Name?: string;
  FIDE_ID?: string;
  Points?: string;
}

/**
 * Formats a numeric standing into a proper English ordinal string
 * (1 -> 1st, 2 -> 2nd, 3 -> 3rd, 11 -> 11th, 12 -> 12th, 13 -> 13th, 21 -> 21st).
 */
export function formatOrdinal(value: number): string {
  const num = Math.trunc(value);
  const abs = Math.abs(num);
  const mod100 = abs % 100;

  if (mod100 >= 11 && mod100 <= 13) {
    return `${num}th`;
  }

  switch (abs % 10) {
    case 1:
      return `${num}st`;
    case 2:
      return `${num}nd`;
    case 3:
      return `${num}rd`;
    default:
      return `${num}th`;
  }
}

/**
 * Builds a clean, filesystem-safe filename stem from a player's name.
 */
export function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'Participant';
}

/**
 * Formats a points string cleanly while preserving halves (e.g., "8" -> "8", "7.5" -> "7.5").
 */
function normalizePoints(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '0';
  const parsed = Number(trimmed);
  if (Number.isNaN(parsed)) return trimmed;
  return Number.isInteger(parsed) ? String(parsed) : parsed.toFixed(1).replace(/\.0$/, '');
}

/**
 * Fetches and parses `/players.csv` purely client-side using PapaParse.
 */
export async function fetchPlayersFromCsv(csvUrl = '/players.csv'): Promise<PlayerRecord[]> {
  const response = await fetch(csvUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not load ${csvUrl} (HTTP ${response.status}).`);
  }

  const csvText = await response.text();

  return new Promise<PlayerRecord[]>((resolve, reject) => {
    Papa.parse<RawCsvRow>(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error(`CSV parse error: ${results.errors[0].message}`));
          return;
        }

        const players: PlayerRecord[] = [];
        for (const row of results.data) {
          const name = (row.Name ?? '').trim();
          const fideId = (row.FIDE_ID ?? '').trim();
          const rankNum = Number.parseInt((row.Rank ?? '').trim(), 10);

          if (!name || Number.isNaN(rankNum)) {
            continue;
          }

          players.push({
            rank: rankNum,
            name,
            fideId,
            points: normalizePoints(row.Points ?? '0'),
            totalRounds: TOURNAMENT.totalRounds,
          });
        }

        players.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
        resolve(players);
      },
      error: (err: Error) => reject(err),
    });
  });
}
