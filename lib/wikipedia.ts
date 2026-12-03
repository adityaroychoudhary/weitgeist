import { cacheLife } from "next/cache";

const UA = "Weitgeist/1.0 (adityaroychoudhary@outlook.com)";

interface RawPage {
  key: string;
  title: string;
  description?: string | null;
  thumbnail?: { url: string } | null;
}

export interface SearchResult {
  key: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
}

export async function searchTitles(q: string): Promise<SearchResult[]> {
  const url = `https://en.wikipedia.org/w/rest.php/v1/search/title?q=${encodeURIComponent(q)}&limit=5`;

  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);

  const data: { pages: RawPage[] } = await res.json();

  return data.pages.map((p) => ({
    key: p.key,
    title: p.title,
    description: p.description ?? null,
    thumbnail: p.thumbnail ? `https:${p.thumbnail.url}` : null,
  }));
}

/* ---------- Summary (hero data) ---------- */

interface RawSummary {
  type: string;
  title: string;
  description?: string;
  extract: string;
  thumbnail?: { source: string; width: number; height: number };
  content_urls?: { desktop?: { page?: string } };
}

export interface ArticleSummary {
  type: string; // "standard", "disambiguation", ...
  title: string;
  description: string | null;
  extract: string;
  image: { src: string; width: number; height: number } | null;
  url: string; // link to the original Wikipedia page
}

export async function getSummary(key: string): Promise<ArticleSummary | null> {
  "use cache";
  cacheLife("hours");

  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(key)}`,
    { headers: { "User-Agent": UA } },
  );

  if (res.status === 404) return null; // a missing article is a normal result
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);

  const d: RawSummary = await res.json();

  return {
    type: d.type,
    title: d.title,
    description: d.description ?? null,
    extract: d.extract,
    image: d.thumbnail
      ? {
          src: d.thumbnail.source,
          width: d.thumbnail.width,
          height: d.thumbnail.height,
        }
      : null,
    url:
      d.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(key)}`,
  };
}

/* ---------- Full article text ---------- */

export async function getArticleText(key: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");

  const params = new URLSearchParams({
    action: "query",
    prop: "extracts",
    explaintext: "1",
    redirects: "1",
    format: "json",
    formatversion: "2",
    titles: key,
  });

  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": UA },
  });
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);

  const json = await res.json();
  const page = json.query?.pages?.[0];
  if (!page || page.missing) return null;

  return (page.extract as string) ?? null;
}

/* ---------- Splitting the text into sections ---------- */

export interface Section {
  heading: string;
  level: number; // 2 = "== X ==", 3 = "=== X ===", ...
  body: string;
}

const SKIP = new Set([
  "references",
  "external links",
  "see also",
  "further reading",
  "notes",
  "bibliography",
  "sources",
  "citations",
]);

export function parseSections(text: string): {
  intro: string;
  sections: Section[];
} {
  const intro: string[] = [];
  const sections: Section[] = [];
  let current: Section | null = null;
  let skipping = false;

  for (const line of text.split("\n")) {
    const m = line.match(/^(={2,})\s*(.+?)\s*\1\s*$/);

    if (m) {
      const level = m[1].length;
      const heading = m[2];

      // A skipped level-2 heading also skips its subsections
      if (level === 2) skipping = SKIP.has(heading.toLowerCase());
      if (skipping) {
        current = null;
        continue;
      }

      current = { heading, level, body: "" };
      sections.push(current);
    } else if (current) {
      current.body += line + "\n";
    } else if (!skipping) {
      intro.push(line);
    }
  }

  return {
    intro: intro.join("\n").trim(),
    sections: sections.map((s) => ({ ...s, body: s.body.trim() })),
  };
}
