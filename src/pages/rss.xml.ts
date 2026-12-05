import type { APIRoute } from 'astro';
import { getPublishedPuzzles, getPuzzleUrl } from '../lib/book';

const SITE_TITLE = 'Advent of Code Book';
const SITE_DESCRIPTION =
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

  const lastBuildDate =
    sorted.length > 0
      ? getPublishDate(sorted[0].data.year, sorted[0].data.day, sorted[0].data.publishedAt)
      : new Date();

  const items = sorted
    .map((puzzle) => {
      const { year, day, title, subtitle, algorithms, publishedAt } = puzzle.data;
      const url = `${baseUrl}${getPuzzleUrl(year, day)}`;
      const pubDate = getPublishDate(year, day, publishedAt).toUTCString();
      const itemTitle = `${year} Day ${day}: ${title}`;
      const desc =
        subtitle ??
        `Theory, program steps, block diagrams, and optimal solutions for Advent of Code ${year} Day ${day}: ${title}.`;
      const categories = algorithms
        .map((alg) => `      <category>${escapeXml(alg)}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(itemTitle)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(desc)}</description>${categories ? `\n${categories}` : ''}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${escapeXml(baseUrl)}/</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
