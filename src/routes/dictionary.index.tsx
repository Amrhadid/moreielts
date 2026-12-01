import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, PageHeader } from "~/components/layout/AppShell";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";
import { Card } from "~/components/ui/Card";
import { EmptyState } from "~/components/ui/EmptyState";
import { Input } from "~/components/ui/Field";
import { Icon } from "~/components/ui/Icon";
import { Progress } from "~/components/ui/Progress";
import { DICTIONARY_TOPICS, TOTAL_WORDS, searchDictionary } from "~/data/dictionary";
import { PremiumGate, useAuth } from "~/lib/auth";
import { useLearnedWords } from "~/lib/practice-queries";

export const Route = createFileRoute("/dictionary/")({
  head: () => ({
    meta: [
      { title: "IELTS Dictionary — vocabulary by topic with Arabic meanings | MoreIELTS" },
      {
        name: "description",
        content:
          "The IELTS words examiners reward, grouped by topic with Arabic meanings, definitions, examples and collocations. Track the words you have learned.",
      },
    ],
  }),
  component: () => (
    <PremiumGate>
      <AppShell>
        <DictionaryPage />
      </AppShell>
    </PremiumGate>
  ),
});

function DictionaryPage() {
  const { user } = useAuth();
  const learnedQ = useLearnedWords(Boolean(user));
  const learned = user ? (learnedQ.data ?? new Set<string>()) : new Set<string>();
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchDictionary(query), [query]);
  const searching = query.trim().length > 0;

  return (
    <div>
      <PageHeader
        title="IELTS Dictionary"
        subtitle="The words IELTS rewards, by topic, with Arabic meanings and examples."
        action={
          user ? (
            <div className="text-end">
              <p className="display tnum text-[1.75rem] leading-none">
                {learned.size}
                <span className="text-base text-muted"> / {TOTAL_WORDS}</span>
              </p>
              <p className="mt-1 text-xs text-muted">words learned</p>
            </div>
          ) : undefined
        }
      />

      <p className="mb-4 text-sm text-muted">New here? Read <Link to="/blog/$slug" params={{ slug: "ielts-dictionary-guide" }} className="font-medium text-brand-700 underline underline-offset-4">how to use this dictionary</Link> in Arabic, with a weekly plan for learning the words.</p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Icon
            name="book"
            size={16}
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a word, a meaning or a definition…"
            className="ps-9"
            aria-label="Search the dictionary"
          />
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/dictionary/a-z">
            <Icon name="list" size={14} /> A–Z
          </Link>
        </Button>
      </div>

      {searching ? (
        results.length === 0 ? (
          <EmptyState
            title="No word matches"
            body="Try a shorter word, or search the Arabic meaning."
          />
        ) : (
          <>
            <p className="mb-3 text-sm text-muted">
              {results.length} {results.length === 1 ? "word" : "words"} for “{query.trim()}”
            </p>
            <div className="grid gap-2.5 md:grid-cols-2">
              {results.map((entry) => (
                <Link
                  key={entry.slug}
                  to="/dictionary/word/$slug"
                  params={{ slug: entry.slug }}
                  className="block"
                >
                  <Card className="h-full p-4 transition-colors hover:border-line-strong">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h3 className="display text-[1.125rem]">{entry.word}</h3>
                          <span className="text-xs italic text-muted">{entry.pos}</span>
                          <Badge tone={entry.band >= 7 ? "brand" : "neutral"}>
                            Band {entry.band}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-muted">{entry.topicName}</p>
                      </div>
                      <span dir="rtl" lang="ar" className="shrink-0 text-base font-medium">
                        {entry.meaning_ar}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{entry.definition}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )
      ) : (
        <>
          <h2 className="display mb-3 text-[1.375rem]">Browse by topic</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {DICTIONARY_TOPICS.map((topic) => {
              const done = topic.words.filter((word) => learned.has(word.slug)).length;
              const complete = done === topic.words.length && done > 0;
              return (
                <Link
                  key={topic.slug}
                  to="/dictionary/category/$slug"
                  params={{ slug: topic.slug }}
                  className="block"
                >
                  <Card
                    className={`h-full p-4 transition-colors hover:border-line-strong ${
                      complete ? "border-good" : ""
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{topic.name}</h3>
                      <span dir="rtl" lang="ar" className="text-sm text-muted">
                        {topic.name_ar}
                      </span>
                    </div>
                    <Progress
                      value={(done / Math.max(1, topic.words.length)) * 100}
                      tone={complete ? "good" : "brand"}
                      className="mt-3"
                      label={`${topic.name}: ${done} of ${topic.words.length} learned`}
                    />
                    <p className="tnum mt-1.5 text-xs text-muted">
                      {done}/{topic.words.length} learned
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
