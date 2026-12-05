import type { APIRoute } from 'astro';
import { getPublishedPuzzles, getPuzzleUrl } from '../lib/book';

const SITE_TITLE = 'Advent of Code Book';
const SITE_SUBTITLE =
  'Algorithmic theory, complexity bounds, block diagrams, and optimal multi-language solutions for every Advent of Code puzzle.';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function getPublishDate(year: number, day: number, publishedAt?: Date): Date {
  return publishedAt ?? new Date(Date.UTC(year, 11, day));
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() ?? 'https://adventofcodebook.statichost.page').replace(/\/+$/, '');
  const puzzles = await getPublishedPuzzles();

  const sorted = [...puzzles].sort((a, b) => {
    const da = getPublishDate(a.data.year, a.data.day, a.data.publishedAt).getTime();
    const db = getPublishDate(b.data.year, b.data.day, b.data.publishedAt).getTime();
    return db - da || b.data.year - a.data.year || b.data.day - a.data.day;
  });

  const updated =
    sorted.length > 0
      ? getPublishDate(sorted[0].data.year, sorted[0].data.day, sorted[0].data.publishedAt)
      : new Date();

  const entries = sorted
    .map((puzzle) => {
      const { year, day, title, subtitle, algorithms, publishedAt } = puzzle.data;
      const url = `${baseUrl}${getPuzzleUrl(year, day)}`;
      const dateIso = getPublishDate(year, day, publishedAt).toISOString();
      const entryTitle = `${year} Day ${day}: ${title}`;
      const summary =
        subtitle ??
        `Theory, program steps, block diagrams, and optimal solutions for Advent of Code ${year} Day ${day}: ${title}.`;
      const categories = algorithms
        .map((alg) => `    <category term="${escapeXml(alg)}" />`)
        .join('\n');

      return `  <entry>
    <title>${escapeXml(entryTitle)}</title>
    <link href="${escapeXml(url)}" rel="alternate" />
    <id>${escapeXml(url)}</id>
    <published>${dateIso}</published>
    <updated>${dateIso}</updated>
    <summary>${escapeXml(summary)}</summary>${categories ? `\n${categories}` : ''}
  </entry>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE_TITLE)}</title>
  <subtitle>${escapeXml(SITE_SUBTITLE)}</subtitle>
  <link href="${escapeXml(baseUrl)}/atom.xml" rel="self" type="application/atom+xml" />
  <link href="${escapeXml(baseUrl)}/" rel="alternate" type="text/html" />
  <id>${escapeXml(baseUrl)}/</id>
  <updated>${updated.toISOString()}</updated>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  });
};
