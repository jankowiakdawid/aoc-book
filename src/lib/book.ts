import { getCollection, type CollectionEntry } from 'astro:content';

export type YearEntry = CollectionEntry<'years'>;
export type PuzzleEntry = CollectionEntry<'puzzles'>;

export interface YearMeta {
  year: number;
  title: string;
  subtitle: string;
  daysCount: number;
}

export const DEFAULT_YEARS: YearMeta[] = [
  { year: 2015, title: '2015', subtitle: 'Where it all began', daysCount: 25 },
  { year: 2016, title: '2016', subtitle: 'Easter Bunny HQ', daysCount: 25 },
  { year: 2017, title: '2017', subtitle: 'Printer & Memory Puzzles', daysCount: 25 },
  { year: 2018, title: '2018', subtitle: 'Chronal Calibration', daysCount: 25 },
  { year: 2019, title: '2019', subtitle: 'The Intcode Odyssey', daysCount: 25 },
  { year: 2020, title: '2020', subtitle: 'Tropical Vacation', daysCount: 25 },
  { year: 2021, title: '2021', subtitle: 'Submarine Expedition', daysCount: 25 },
  { year: 2022, title: '2022', subtitle: 'Jungle Expedition', daysCount: 25 },
  { year: 2023, title: '2023', subtitle: 'Snow Island Restoration', daysCount: 25 },
  { year: 2024, title: '2024', subtitle: 'Chief Historian Search', daysCount: 25 },
  { year: 2025, title: '2025', subtitle: 'North Pole Workshop', daysCount: 12 },
];

export interface YearChapter {
  year: number;
  title: string;
  subtitle: string;
  summary?: string;
  daysCount: number;
  entry?: YearEntry;
  puzzles: PuzzleEntry[];
}

export function formatDay(day: number): string {
  return String(day).padStart(2, '0');
}

export function getYearUrl(year: number): string {
  return `/${year}`;
}

export function getPuzzleUrl(year: number, day: number): string {
  return `/${year}/day-${formatDay(day)}`;
}

export function getAocPuzzleUrl(year: number, day: number): string {
  return `https://adventofcode.com/${year}/day/${day}`;
}

export async function getPublishedPuzzles(): Promise<PuzzleEntry[]> {
  const all = await getCollection('puzzles', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.year - b.data.year || a.data.day - b.data.day);
}

export async function getBookChapters(): Promise<YearChapter[]> {
  const [yearEntries, puzzles] = await Promise.all([
    getCollection('years'),
    getPublishedPuzzles(),
  ]);

  const yearEntryMap = new Map<number, YearEntry>();
  for (const entry of yearEntries) {
    yearEntryMap.set(entry.data.year, entry);
  }

  const puzzlesByYear = new Map<number, PuzzleEntry[]>();
  for (const puzzle of puzzles) {
    const list = puzzlesByYear.get(puzzle.data.year) ?? [];
    list.push(puzzle);
    puzzlesByYear.set(puzzle.data.year, list);
  }

  const yearNumbers = new Set<number>([
    ...DEFAULT_YEARS.map((y) => y.year),
    ...yearEntryMap.keys(),
    ...puzzlesByYear.keys(),
  ]);

  const defaultMap = new Map(DEFAULT_YEARS.map((y) => [y.year, y]));

  return Array.from(yearNumbers)
    .sort((a, b) => a - b)
    .map((year) => {
      const fallback = defaultMap.get(year);
      const entry = yearEntryMap.get(year);
      const yearPuzzles = puzzlesByYear.get(year) ?? [];

      return {
        year,
        title: entry?.data.title ?? fallback?.title ?? String(year),
        subtitle: entry?.data.subtitle ?? fallback?.subtitle ?? '',
        summary: entry?.data.summary,
        daysCount: entry?.data.daysCount ?? fallback?.daysCount ?? 25,
        entry,
        puzzles: yearPuzzles,
      };
    });
}

export async function getPuzzleNeighbors(
  year: number,
  day: number,
): Promise<{ prev?: PuzzleEntry; next?: PuzzleEntry }> {
  const puzzles = await getPublishedPuzzles();
  const idx = puzzles.findIndex((p) => p.data.year === year && p.data.day === day);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? puzzles[idx - 1] : undefined,
    next: idx < puzzles.length - 1 ? puzzles[idx + 1] : undefined,
  };
}
