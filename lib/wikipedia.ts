"server only";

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

  const res = await fetch(url, {
    headers: { "User-Agent": UA },
  });

  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);

  const data: { pages: RawPage[] } = await res.json();

  return data.pages.map((p) => ({
    key: p.key,
    title: p.title,
    description: p.description ?? null,
    thumbnail: p.thumbnail ? `https:${p.thumbnail.url}` : null,
  }));
}
