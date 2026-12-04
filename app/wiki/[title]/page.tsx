import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { InputButtonGroup } from "@/components/Searchbar";
import { getArticleText, getSummary, parseSections } from "@/lib/wikipedia";

export default function Page({ params }: PageProps<"/wiki/[title]">) {
  return (
    <div className="article-shell">
      <header className="site-header article-header">
        <Link href="/" className="brand-lockup" aria-label="Weitgeist home">
          <span className="brand-name">Weitgeist</span>
        </Link>
        <div className="article-search">
          <InputButtonGroup />
        </div>
      </header>

      <Suspense fallback={<ArticleSkeleton />}>
        <Article params={params} />
      </Suspense>
    </div>
  );
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function paragraphs(text: string) {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

async function Article({ params }: { params: Promise<{ title: string }> }) {
  const { title } = await params;
  const key = safeDecode(title);

  const [summary, text] = await Promise.all([
    getSummary(key),
    getArticleText(key),
  ]);

  if (!summary) notFound();

  if (summary.type === "disambiguation") {
    return (
      <main className="article-main">
        <h1 className="article-title">
          {summary.title}
        </h1>
        <p className="article-description">
          This term can refer to several different things. Try a more specific
          search, or see the full list on Wikipedia.
        </p>
        <a
          href={summary.url}
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          View the list on Wikipedia
        </a>
      </main>
    );
  }

  const { intro, sections } = text
    ? parseSections(text)
    : { intro: summary.extract, sections: [] };

  return (
    <main className="article-main">
      <h1 className="article-title">
        {summary.title}
      </h1>
      {summary.description && (
        <p className="article-description">
          {summary.description}
        </p>
      )}

      <div className="article-intro">
        {paragraphs(intro || summary.extract).map((p, i) => (
          <p key={i} className="article-paragraph article-lead">
            {p}
          </p>
        ))}
      </div>

      {sections.map((s, i) => (
        <section key={`${i}-${s.heading}`} className="article-section">
          {s.level === 2 ? (
            <h2 className="article-heading">
              {s.heading}
            </h2>
          ) : (
            <h3 className="article-subheading">{s.heading}</h3>
          )}
          {paragraphs(s.body).map((p, j) => (
            <p key={j} className="article-paragraph">
              {p}
            </p>
          ))}
        </section>
      ))}

      <footer className="article-footer">
        <a
          href={summary.url}
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          View on Wikipedia
        </a>
        <p className="mt-2">
          Text from Wikipedia, available under the{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="source-link"
          >
            CC BY-SA 4.0
          </a>{" "}
          license.
        </p>
      </footer>
    </main>
  );
}

function ArticleSkeleton() {
  return (
    <div className="article-main article-skeleton">
      <div className="skeleton-line skeleton-kicker" />
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-description" />
      <div className="skeleton-copy">
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
      </div>
    </div>
  );
}
