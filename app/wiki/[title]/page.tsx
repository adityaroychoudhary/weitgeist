import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { InputButtonGroup } from "@/components/Searchbar";
import { getArticleText, getSummary, parseSections } from "@/lib/wikipedia";

export default function Page({ params }: PageProps<"/wiki/[title]">) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-4xl items-center gap-4 px-6 py-4">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          Weitgeist
        </Link>
        <div className="ml-auto w-full max-w-sm">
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
      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-4xl font-semibold tracking-tight">
          {summary.title}
        </h1>
        <p className="mt-4 text-muted-foreground">
          This term can refer to several different things. Try a more specific
          search, or see the full list on Wikipedia.
        </p>
        <a
          href={summary.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block underline underline-offset-4"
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
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-8">
      <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
        {summary.title}
      </h1>
      {summary.description && (
        <p className="mt-3 text-base text-muted-foreground">
          {summary.description}
        </p>
      )}

      {/*{summary.image && (
        <Image
          src={summary.image.src}
          alt={summary.title}
          width={summary.image.width}
          height={summary.image.height}
          className="mt-8 h-auto max-h-96 w-full rounded-2xl object-cover"
          priority
        />
      )}*/}

      <div className="mt-8">
        {paragraphs(intro || summary.extract).map((p, i) => (
          <p key={i} className="mt-4 text-base leading-8">
            {p}
          </p>
        ))}
      </div>

      {sections.map((s, i) => (
        <section key={`${i}-${s.heading}`} className="mt-12">
          {s.level === 2 ? (
            <h2 className="text-2xl font-semibold tracking-tight">
              {s.heading}
            </h2>
          ) : (
            <h3 className="text-xl font-semibold">{s.heading}</h3>
          )}
          {paragraphs(s.body).map((p, j) => (
            <p key={j} className="mt-4 leading-8 text-foreground/90">
              {p}
            </p>
          ))}
        </section>
      ))}

      <footer className="mt-16 border-t pt-6 text-sm text-muted-foreground">
        <a
          href={summary.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          View on Wikipedia
        </a>
        <p className="mt-2">
          Text from Wikipedia, available under the{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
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
    <div className="mx-auto max-w-3xl animate-pulse px-6 pt-8">
      <div className="h-12 w-2/3 rounded-lg bg-white/10" />
      <div className="mt-4 h-5 w-1/3 rounded bg-white/10" />
      <div className="mt-8 h-64 w-full rounded-2xl bg-white/10" />
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full rounded bg-white/10" />
        <div className="h-4 w-full rounded bg-white/10" />
        <div className="h-4 w-5/6 rounded bg-white/10" />
      </div>
    </div>
  );
}
