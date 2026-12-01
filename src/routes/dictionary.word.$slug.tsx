import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AppShell } from "~/components/layout/AppShell";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";
import { Card } from "~/components/ui/Card";
import { Icon } from "~/components/ui/Icon";
import { dictionaryEntry, dictionaryTopic, topicNeighbours } from "~/data/dictionary";
import { useAuth } from "~/lib/auth";
import { useLearnedWords, useToggleLearned } from "~/lib/practice-queries";

export const Route = createFileRoute("/dictionary/word/$slug")({
  loader: ({ params }) => {
    const entry = dictionaryEntry(params.slug);
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.word} — ${loaderData.meaning_ar} | IELTS Dictionary` },
          {
            name: "description",
            content: `${loaderData.word} (${loaderData.pos}): ${loaderData.definition} Arabic: ${loaderData.meaning_ar}. Example: ${loaderData.example}`,
          },
          { property: "og:title", content: `${loaderData.word} — ${loaderData.meaning_ar}` },
          { property: "og:description", content: loaderData.definition },
        ]
      : [],
  }),
  component: WordPage,
});

function highlight(example: string, word: string): ReactNode {
  const stem = word.length > 4 ? word.slice(0, word.length - (word.endsWith("e") ? 1 : 0)) : word;
  const re = new RegExp(`(\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "i");
  const parts = example.split(re);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="font-semibold">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function WordPage() {
  const entry = Route.useLoaderData();
  const { user, isPremium } = useAuth();
  const learnedQ = useLearnedWords(Boolean(user));
  const toggle = useToggleLearned(user?.id);
  const learned = Boolean(user && (learnedQ.data ?? new Set<string>()).has(entry.slug));
  const topic = dictionaryTopic(entry.topicSlug);
  const { previous, next } = topicNeighbours(entry.slug);
  const siblings = (topic?.words ?? [])
    .filter((word) => word.slug !== entry.slug)
    .slice(0, 6);

  return (
    <AppShell>
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link to="/dictionary" className="hover:text-ink">
          Dictionary
        </Link>{" "}
        /{" "}
        {isPremium ? (
          <Link
            to="/dictionary/category/$slug"
            params={{ slug: entry.topicSlug }}
            className="hover:text-ink"
          >
            {entry.topicName}
          </Link>
        ) : (
          <span>{entry.topicName}</span>
        )}{" "}
        / <span className="text-ink">{entry.word}</span>
      </nav>

      <article className="mt-4 max-w-3xl">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="display text-[2rem] leading-tight sm:text-[2.5rem]">{entry.word}</h1>
          <span className="text-sm italic text-muted">{entry.pos}</span>
          <Badge tone={entry.band >= 7 ? "brand" : "neutral"}>Band {entry.band}</Badge>
        </div>

        <p className="mt-3">
          <span dir="rtl" lang="ar" className="inline-block text-[1.5rem] font-semibold leading-snug">
            {entry.meaning_ar}
          </span>
        </p>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">{entry.definition}</p>

        <Card className="mt-5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">In a sentence</p>
          <p className="mt-2 font-serif text-[1.0625rem] italic leading-relaxed">
            {highlight(entry.example, entry.word)}
          </p>
        </Card>

        {entry.collocations.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Goes with</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {entry.collocations.map((collocation) => (
                <span key={collocation} className="rounded-md bg-paper px-2 py-1 text-sm text-ink-soft">
                  {collocation}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {user ? (
            <Button
              variant={learned ? "secondary" : "outline"}
              onClick={() => toggle.mutate({ slug: entry.slug, learned: !learned })}
              aria-pressed={learned}
            >
              <Icon name="check" size={14} /> {learned ? "Learned" : "I know this word"}
            </Button>
          ) : (
            <Button asChild>
              <Link to="/login">Sign in to track your words</Link>
            </Button>
          )}
          <span className="text-sm text-muted">
            {entry.topicName} · {entry.topicNameAr}
          </span>
          <span className="text-sm text-muted">
            · <Link to="/blog/$slug" params={{ slug: "ielts-dictionary-guide" }} className="font-medium text-brand-700 underline underline-offset-4">how to use this dictionary</Link>
          </span>
        </div>

        {!isPremium && (
          <Card className="mt-6 border-brand-100 bg-brand-50 p-5">
            <p className="font-semibold text-brand-700">The full dictionary is part of Premium</p>
            <p className="mt-1 text-sm text-ink-soft">
              Every topic, all {entry.topicName.toLowerCase()} words, flashcards and your learned
              count, alongside the mock exams and practice sets.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link to="/pricing">See Premium</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </Card>
        )}

        {isPremium && (previous || next) && (
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
            {previous ? (
              <Link
                to="/dictionary/word/$slug"
                params={{ slug: previous.slug }}
                className="inline-flex items-center gap-1.5 text-muted hover:text-ink"
              >
                <Icon name="arrowRight" size={14} className="rotate-180" /> {previous.word}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to="/dictionary/word/$slug"
                params={{ slug: next.slug }}
                className="inline-flex items-center gap-1.5 text-muted hover:text-ink"
              >
                {next.word} <Icon name="arrowRight" size={14} />
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}

        {isPremium && siblings.length > 0 && (
          <section className="mt-8">
            <h2 className="display text-[1.25rem]">More {entry.topicName.toLowerCase()} words</h2>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {siblings.map((word) => (
                <Link
                  key={word.slug}
                  to="/dictionary/word/$slug"
                  params={{ slug: word.slug }}
                  className="flex items-baseline justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-line hover:bg-paper"
                >
                  <span className="truncate text-sm font-medium">{word.word}</span>
                  <span dir="rtl" lang="ar" className="shrink-0 text-sm text-muted">
                    {word.meaning_ar}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </AppShell>
  );
}
