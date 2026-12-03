import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">
        No article found
      </h1>
      <p className="mt-4 text-muted-foreground">
        We couldn&apos;t find a Wikipedia page with that title.
      </p>
      <Link href="/" className="mt-8 inline-block underline underline-offset-4">
        Back to search
      </Link>
    </main>
  );
}
