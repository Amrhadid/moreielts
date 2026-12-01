import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "~/components/layout/AppShell";
import { Badge } from "~/components/ui/Badge";
import { Card } from "~/components/ui/Card";
import { Icon } from "~/components/ui/Icon";
import { DICTIONARY_ALPHABET, TOTAL_WORDS } from "~/data/dictionary";
import { PremiumGate } from "~/lib/auth";

export const Route = createFileRoute("/dictionary/a-z")({
  head: () => ({
    meta: [
      { title: "All IELTS dictionary words A–Z | MoreIELTS" },
      {
        name: "description",
        content: `Every word in the MoreIELTS dictionary, ${TOTAL_WORDS} IELTS words from A to Z with Arabic meanings.`,
      },
    ],
  }),
  component: () => (
    <PremiumGate>
      <AppShell>
        <AlphabetPage />
      </AppShell>
    </PremiumGate>
  ),
});

function AlphabetPage() {
  return (
    <div>
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link to="/dictionary" className="hover:text-ink">
          Dictionary
        </Link>{" "}
        / <span className="text-ink">A–Z</span>
      </nav>
      <div className="mt-4">
        <PageHeader
          title="All words A–Z"
          subtitle={`${TOTAL_WORDS} words, with the topic each one belongs to.`}
        />
      </div>

      <div className="sticky top-0 z-10 -mx-1 mb-5 flex flex-wrap gap-1 bg-surface/95 px-1 py-2 backdrop-blur">
        {DICTIONARY_ALPHABET.map(({ letter, entries }) => (
          <a
            key={letter}
            href={`#letter-${letter}`}
            className="grid size-8 place-items-center rounded-lg border border-line text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
            aria-label={`${letter}, ${entries.length} words`}
          >
            {letter}
          </a>
        ))}
      </div>

      <div className="space-y-7">
        {DICTIONARY_ALPHABET.map(({ letter, entries }) => (
          <section key={letter} id={`letter-${letter}`} className="scroll-mt-20">
            <h2 className="display mb-2 text-[1.25rem]">{letter}</h2>
            <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((entry) => (
                <Link
                  key={entry.slug}
                  to="/dictionary/word/$slug"
                  params={{ slug: entry.slug }}
                  className="flex items-baseline justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-line hover:bg-paper"
                >
                  <span className="min-w-0 truncate text-sm font-medium">{entry.word}</span>
                  <span dir="rtl" lang="ar" className="shrink-0 text-sm text-muted">
                    {entry.meaning_ar}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="font-semibold">Prefer them grouped by topic?</p>
          <p className="text-sm text-muted">
            Environment, health, education and 13 more, each with its own progress.
          </p>
        </div>
        <Link
          to="/dictionary"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-paper"
        >
          <Icon name="arrowRight" size={14} className="rotate-180" /> Topics
        </Link>
      </Card>
    </div>
  );
}
