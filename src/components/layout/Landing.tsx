import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Headphones,
  Layers,
  Mic,
  Menu,
  PenLine,
  Volume2,
} from "lucide-react";

import { Footer } from "./Footer";
import type { DictionaryEntry } from "~/data/dictionary";

export const HOME_NAV = [
  { label: "الاشتراك", to: "/pricing" as const },
  { label: "الاختبار التجريبي", to: "/mock" as const },
  { label: "تطوير المهارات", to: "/enhance" as const },
  { label: "القاموس", to: "/dictionary" as const },
  { label: "المدونة", to: "/blog" as const },
];

const STATS = [
  { icon: PenLine, title: "مختبر الكتابة", sub: "تدريب على مهمتَي الكتابة" },
  { icon: BookOpen, title: "مفردات الآيلتس", sub: "قاموس شامل ومصنف" },
  { icon: FileText, title: "اختبار تجريبي", sub: "يحاكي تجربة الاختبار" },
  { icon: Layers, title: "٤ مهارات أساسية", sub: "القراءة، الاستماع، التحدث، الكتابة" },
];

const SKILLS = [
  {
    en: "Reading",
    img: "skill-reading",
    ar: "القراءة",
    desc: "اقرأ وافهم النصوص الأكاديمية بدقة وفعالية.",
    icon: BookOpen,
    bg: "linear-gradient(160deg,#fff3f3 0%,#fbe1e1 100%)",
    fg: "#d64550",
  },
  {
    en: "Listening",
    img: "skill-listening",
    ar: "الاستماع",
    desc: "استمع بتركيز وافهم المحاضرات والمحادثات.",
    icon: Headphones,
    bg: "linear-gradient(160deg,#eefaf3 0%,#d9f0e4 100%)",
    fg: "#178a6a",
  },
  {
    en: "Speaking",
    img: "skill-speaking",
    ar: "التحدث",
    desc: "تدرّب على التعبير عن أفكارك بوضوح وطلاقة.",
    icon: Mic,
    bg: "linear-gradient(160deg,#fff6ec 0%,#ffe6cf 100%)",
    fg: "#e07b2a",
  },
  {
    en: "Writing",
    img: "skill-writing",
    ar: "الكتابة",
    desc: "تعلّم بناء إجابات منظمة ومتماسكة.",
    icon: PenLine,
    bg: "linear-gradient(160deg,#eef4fd 0%,#dbe7fa 100%)",
    fg: "#2f6fcb",
  },
];

export function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div dir="rtl" lang="ar" className="dsg">
      <style>{css}</style>
      <header className="border-b border-[#efefec]">
        <div className="dsg-wrap flex flex-wrap items-center justify-between gap-3 py-4">
          <Link to="/" className="dsg-logo">More<span>IELTS</span></Link>
          <nav id="home-nav" className={`order-last ${open ? "flex" : "hidden"} w-full flex-col gap-4 py-2 font-bold lg:order-none lg:flex lg:w-auto lg:flex-row lg:gap-6`}>
            {HOME_NAV.map(n => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          </nav>
          <div className="flex items-center gap-3 text-sm font-bold">
            <Link to="/login">تسجيل الدخول</Link>
            <Link to="/signup" className="max-sm:!hidden dsg-btn dsg-btn-solid dsg-btn-sm">إنشاء حساب</Link>
            <button className="lg:hidden p-1" aria-expanded={open} aria-controls="home-nav" aria-label="القائمة" onClick={() => setOpen(!open)}>
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <section className="dsg-hero">
          <div className="dsg-wrap dsg-hero-grid">
            <div className="dsg-hero-copy">
              <span className="dsg-eyebrow">IELTS</span>
              <h1>
                كل ما تحتاجه للاستعداد للآيلتس،
                <br />
                <em>في مكان واحد</em>
              </h1>
              <p>اختبار تجريبي، قاموس شامل، وأدوات لتطوير مهاراتك الأربع.</p>
              <div className="dsg-actions">
                <Link to="/login" className="dsg-btn dsg-btn-solid">
                  ابدأ رحلتك الآن
                  <ArrowLeft size={18} />
                </Link>
                <a href="#program" className="dsg-btn dsg-btn-outline">
                  اكتشف البرنامج
                </a>
              </div>
            </div>
            <WordOfDayCard />
          </div>
        </section>

        <section className="dsg-stats">
          <div className="dsg-wrap dsg-stats-row">
            {STATS.map((s) => (
              <div key={s.title} className="dsg-stat">
                <span className="dsg-stat-ico">
                  <s.icon size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <strong>{s.title}</strong>
                  <span>{s.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="program" className="dsg-section">
          <div className="dsg-wrap">
            <div className="dsg-sec-head">
              <h2>تعلّم. تدرّب. طوّر مستواك.</h2>
              <p>كل ما تحتاجه للاستعداد للآيلتس في تجربة تعليمية متكاملة ومنظمة.</p>
            </div>

            <div className="dsg-cards">
              <ProductCard
                tone="linear-gradient(135deg,#fff7ee 0%,#ffe9d2 100%)"
                title="مختبر الكتابة"
                desc="تدرّب على كتابة إجاباتك لمهمتَي الآيلتس."
                cta="ابدأ الكتابة"
                to="/writing-lab"
                img="skill-writing"
              />
              <ProductCard
                tone="linear-gradient(135deg,#eef5fd 0%,#dbe9fa 100%)"
                title="قاموس الآيلتس"
                desc="وسّع حصيلتك من الكلمات المهمة للاستعداد للآيلتس."
                cta="افتح القاموس"
                to="/dictionary"
                img="skill-reading"
              />
              <ProductCard
                tone="linear-gradient(135deg,#eefaf6 0%,#d7f0e8 100%)"
                title="اختبار تجريبي يحاكي الاختبار الحقيقي"
                desc="استعد لتجربة الاختبار ومهاراته الأربع."
                cta="استكشف الاختبار"
                to="/mock"
                img="card-mock-test"
              />
              <ProductCard
                tone="linear-gradient(135deg,#f3f1fc 0%,#e4dff6 100%)"
                title="أدوات للتعلم وتطوير المهارات"
                desc="تعلّم وطبّق ومارس."
                cta="استكشف الأدوات"
                to="/enhance"
                img="card-tools"
              />
            </div>
          </div>
        </section>

        <section className="dsg-section dsg-section-tight">
          <div className="dsg-wrap">
            <div className="dsg-sec-head">
              <h2>رتّب الكلمات واصنع الجملة</h2>
              <p>تمرين قصير: اقرأ المعنى، رتّب الكلمات، واحصل على التصحيح فوراً.</p>
            </div>
            <SentenceBuilder />
          </div>
        </section>

        <section className="dsg-section dsg-section-tight">
          <div className="dsg-wrap">
            <div className="dsg-sec-head">
              <h2>طوّر مهاراتك الأربع</h2>
              <p>تعلّم باستراتيجيات فعالة وتمارين عملية لكل مهارة.</p>
            </div>

            <div className="dsg-skills">
              {SKILLS.map((s, i) => (
                <div key={s.en} className="dsg-skill">
                  <span className="dsg-skill-bg" style={{ background: s.bg }} aria-hidden />
                  <div className="dsg-skill-top">
                    <span className="dsg-mono">{s.en}</span>
                    <span className="dsg-mono dsg-mono-dim">0{i + 1}</span>
                  </div>
                  <div className="dsg-skill-head">
                    <s.icon size={26} color={s.fg} strokeWidth={1.8} />
                    <span className="dsg-skill-ar">{s.ar}</span>
                  </div>
                  <img
                    src={`/design/${s.img}.webp`}
                    alt=""
                    width={800}
                    height={800}
                    loading="lazy"
                    className="dsg-skill-art"
                  />
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="dsg-band">
              <div>
                <h3>ابدأ استعدادك للآيلتس اليوم</h3>
                <p>رحلة أكثر تنظيماً نحو أهدافك الأكاديمية.</p>
              </div>
              <a href="#program" className="dsg-btn dsg-btn-solid">
                استكشف البرنامج
                <ArrowLeft size={18} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <div dir="ltr" lang="en"><Footer /></div>
    </div>
  );
}
const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

function toArabicDigits(value: string): string {
  return value.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/** The Cairo calendar day, as `YYYY-MM-DD`, so the word turns over at local midnight. */
function cairoDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** FNV-1a: a stable hash so the same day always lands on the same word. */
function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function arabicDate(date: Date): string {
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function hoursUntilNextWord(date: Date): number {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .split(":");
  const minutesToday = Number(hour) * 60 + Number(minute);
  return Math.max(1, Math.round((1440 - minutesToday) / 60));
}

/** Last-resort pronunciation when no stored clip is available. */
function speakWithBrowserVoice(word: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function WordOfDayCard() {

  const [today, setToday] = useState(() => new Date());
  const [dictionary, setDictionary] = useState<DictionaryEntry[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    import("~/data/dictionary")
      .then(({ DICTIONARY_ENTRIES }) => setDictionary(DICTIONARY_ENTRIES))
      .catch(() => setFailed(true));
    const timer = window.setInterval(() => setToday(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const entry = dictionary[hashString(cairoDayKey(today)) % dictionary.length];
  return (
    <div className="dsg-dict">
      <span className="dsg-dict-halo" aria-hidden />
      <div className="dsg-dict-card">
        <div className="dsg-dict-top">
          <span className="dsg-dict-badge">
            <img src="/design/skill-reading.webp" alt="" width={34} height={34} />
            قاموس الآيلتس
          </span>
          <span className="dsg-mono dsg-dict-count" dir="ltr">
            IELTS
          </span>
        </div>

        <div className="dsg-dict-tag">كلمة اليوم · {arabicDate(today)}</div>

        {entry ? (
          <>
            <div className="dsg-dict-head">
              <div>
                <h2 className="dsg-hw" dir="ltr">
                  {entry.word}
                </h2>
              </div>
              <button type="button" className="dsg-play" onClick={() => speakWithBrowserVoice(entry.word)}>
                <Volume2 size={15} strokeWidth={1.9} />
                اسمع
              </button>
            </div>

            {entry.meaning_ar ? <div className="dsg-ar-mean">{entry.meaning_ar}</div> : null}

            {entry.example ? (
              <div className="dsg-ex">
                <span className="dsg-ex-label">EXAMPLE</span>
                <p dir="ltr">{entry.example}</p>
              </div>
            ) : null}

            <div className="dsg-dict-foot">
              <span className="dsg-chip">{entry.topicNameAr}</span>
              <span className="dsg-next">
                كلمة الغد بعد {toArabicDigits(String(hoursUntilNextWord(today)))} ساعة
              </span>
            </div>
          </>
        ) : (
          <div className="dsg-dict-skel">
            {failed ? (
              <p>تعذّر تحميل كلمة اليوم الآن.</p>
            ) : (
              <>
                <i />
                <i />
                <i />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Make-the-sentence exercise
 *
 * One fixed sentence. The visitor taps the shuffled words into the answer box,
 * taps تحقّق, and gets the correction. No counter, no next question, no score.
 * ------------------------------------------------------------------------ */

const SENTENCE = [
  "Children",
  "are",
  "often",
  "more",
  "resilient",
  "than",
  "their",
  "parents",
  "expect.",
];

/** The shuffled order the chips are shown in (indices into SENTENCE). */
const SENTENCE_BANK = [2, 8, 3, 1, 6, 0, 4, 7, 5];

const SENTENCE_MEANING = "الأطفال غالباً أكثر قدرة على التعافي مما يتوقعه آباؤهم.";
const SENTENCE_GLOSS = "resilient = قادر على التعافي بسرعة";

function SentenceBuilder() {
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);

  const complete = placed.length === SENTENCE.length;
  const bank = SENTENCE_BANK.filter((i) => !placed.includes(i));

  const place = (index: number) => {
    if (result) return;
    setPlaced((current) => [...current, index]);
  };

  const remove = (position: number) => {
    if (result) return;
    setPlaced((current) => current.filter((_, i) => i !== position));
  };

  const check = () => {
    const attempt = placed.map((i) => SENTENCE[i]).join(" ");
    setResult(attempt === SENTENCE.join(" ") ? "right" : "wrong");
  };

  const reset = () => {
    setPlaced([]);
    setResult(null);
  };

  return (
    <div className="dsg-sent">
      <div className="dsg-sent-label">المعنى المطلوب</div>
      <div className="dsg-sent-prompt">{SENTENCE_MEANING}</div>

      <div
        className={`dsg-answer${placed.length === 0 ? " is-empty" : ""}${
          result === "right" ? " is-right" : result === "wrong" ? " is-wrong" : ""
        }`}
        dir="ltr"
      >
        {placed.length === 0 ? (
          <span className="dsg-ghost" dir="rtl">
            اضغط الكلمات بالأسفل لتكوين الجملة
          </span>
        ) : (
          placed.map((index, position) => (
            <button
              key={`${index}-${position}`}
              type="button"
              className="dsg-tok"
              onClick={() => remove(position)}
            >
              {SENTENCE[index] ?? ""}
            </button>
          ))
        )}
      </div>

      {bank.length > 0 ? (
        <div className="dsg-bank" dir="ltr">
          {bank.map((index) => (
            <button key={index} type="button" className="dsg-tok" onClick={() => place(index)}>
              {SENTENCE[index] ?? ""}
            </button>
          ))}
        </div>
      ) : null}

      {result === "right" ? (
        <div className="dsg-fb is-right">
          <h3>إجابة صحيحة</h3>
          <p className="dsg-fb-note">{SENTENCE_GLOSS}</p>
        </div>
      ) : null}

      {result === "wrong" ? (
        <div className="dsg-fb is-wrong">
          <h3>ليست بالترتيب الصحيح</h3>
          <p className="dsg-fb-sentence" dir="ltr">
            {SENTENCE.join(" ")}
          </p>
          <p className="dsg-fb-note">{SENTENCE_GLOSS}</p>
        </div>
      ) : null}

      <div className="dsg-sent-actions">
        {result ? (
          <button type="button" className="dsg-btn dsg-btn-outline dsg-btn-sm" onClick={reset}>
            أعد المحاولة
          </button>
        ) : (
          <button
            type="button"
            className={`dsg-btn dsg-btn-sm${complete ? " dsg-btn-solid" : " dsg-btn-idle"}`}
            onClick={check}
            disabled={!complete}
          >
            تحقّق
          </button>
        )}
        <span className="dsg-sent-hint">اضغط الكلمات بالترتيب · تصحيح فوري</span>
      </div>
    </div>
  );
}

function ProductCard({
  tone,
  title,
  desc,
  cta,
  to,
  img,
}: {
  tone: string;
  title: string;
  desc: string;
  cta: string;
  to: "/writing-lab" | "/mock" | "/dictionary" | "/enhance";
  img: string;
}) {
  return (
    <article className="dsg-card">
      <span className="dsg-card-bg" style={{ background: tone }} aria-hidden />
      <div className="dsg-card-copy">
        <h3>{title}</h3>
        <p>{desc}</p>
        <Link to={to} className="dsg-btn dsg-btn-outline dsg-btn-sm">
          {cta}
          <ArrowLeft size={16} />
        </Link>
      </div>
      <img
        className="dsg-card-art"
        src={`/design/${img}.webp`}
        alt=""
        width={1200}
        height={img.startsWith("skill-") ? 1200 : 800}
        loading="lazy"
      />
    </article>
  );
}

/* ---------- Scoped styles ---------- */

const css = `
.dsg { --t: #5753c9; --t-dark: #403ca4; --navy: #0d3b5e; --ink: #1a1a1a; --muted: #5b6670; --line: #efefec; --line-2: #e6ebef; --lavender: #f2f2ff;
  font-family: "Tajawal", "Noto Naskh Arabic", sans-serif; color: var(--ink); background: #fff; overflow-x: clip; }
.dsg * { box-sizing: border-box; }
.dsg a:not(.dsg-btn) { text-decoration: none; color: inherit; }
.dsg svg { display: block; max-width: 100%; height: auto; }
.dsg-wrap { width: min(1160px, calc(100% - 40px)); margin-inline: auto; }
.dsg-mono { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 10.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--t); }
.dsg-mono-dim { color: #b9c2c8; }
.dsg-logo { font-family: Inter, sans-serif; font-weight: 800; font-size: 22px; letter-spacing: -.02em; color: var(--ink); direction: ltr; }
.dsg-logo span { color: var(--t); }
.dsg-logo-sm { font-size: 18px; }

.dsg-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; border-radius: 999px; padding: 13px 26px; font-weight: 700; font-size: 16px; font-family: inherit; border: 0; cursor: pointer; transition: transform .15s, box-shadow .15s, background .15s, border-color .15s; }
.dsg-btn:active { transform: scale(.98); }
.dsg-btn-sm { padding: 9px 18px; font-size: 14px; }
.dsg-btn-solid { background: var(--t); color: #fff; box-shadow: 0 10px 24px -14px rgba(87,83,201,.9); }
.dsg-btn-solid:hover { background: var(--t-dark); }
.dsg-btn-outline { background: #fff; color: var(--t); border: 1.5px solid rgba(87,83,201,.35); }
.dsg-btn-outline:hover { background: #efefff; }
.dsg-btn-idle { background: #cfdadd; color: #fff; cursor: default; box-shadow: none; }

.dsg-hero { padding: 52px 0 40px; }
.dsg-hero-grid { display: grid; gap: 36px; align-items: center; }
.dsg-eyebrow { display: inline-flex; align-items: center; gap: 10px; color: var(--t); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 11px; letter-spacing: .16em; text-transform: uppercase; }
.dsg-eyebrow:before { content: ""; width: 28px; height: 1.5px; background: var(--t); opacity: .5; }
.dsg-hero-copy h1 { margin: 18px 0 0; font-size: clamp(34px, 4.6vw, 56px); line-height: 1.16; font-weight: 800; letter-spacing: -.015em; color: var(--navy); }
.dsg-hero-copy h1 em { font-style: normal; color: var(--t); }
.dsg-hero-copy p { margin: 20px 0 0; font-size: 17px; line-height: 1.75; color: var(--muted); max-width: 44ch; }
.dsg-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }

.dsg-dict { min-width: 0; overflow-wrap: anywhere; position: relative; }
.dsg-dict-halo { position: absolute; inset: -8% -6% -6%; border-radius: 50%; background: radial-gradient(closest-side, rgba(87,83,201,.13), rgba(87,83,201,0) 70%); filter: blur(2px); }
.dsg-dict-card { position: relative; background: #fff; border: 1px solid var(--line-2); border-radius: 24px; padding: 18px 18px 16px; box-shadow: 0 44px 80px -64px rgba(13,59,94,.75), 0 2px 6px -4px rgba(13,59,94,.10); }
.dsg-dict-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 14px; }
.dsg-dict-badge { display: flex; align-items: center; gap: 10px; font-size: 13.5px; font-weight: 700; color: var(--navy); }
.dsg-dict-badge img { width: 34px; height: 34px; border-radius: 11px; object-fit: cover; border: 1px solid var(--line-2); }
.dsg-dict-count { color: #93a1aa; }
.dsg-dict-tag { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: normal; text-transform: uppercase; color: #5b6670; margin-bottom: 10px; }
.dsg-dict-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; }
.dsg-hw { margin: 0; font-family: Inter, sans-serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -.02em; line-height: 1.1; }
.dsg-phon { margin-top: 6px; display: flex; align-items: center; gap: 10px; font-family: Inter, sans-serif; font-size: 12px; color: #8b98a1; }
.dsg-pos2 { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--t); }
.dsg-play { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 15px; border-radius: 999px; border: 0; background: var(--t); color: #fff; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; box-shadow: 0 12px 24px -16px rgba(87,83,201,.95); flex: none; }
.dsg-play:hover { background: var(--t-dark); }
.dsg-ar-mean { margin-top: 12px; font-size: 19px; font-weight: 700; color: #1f2b33; }
.dsg-en-def { margin-top: 4px; font-family: Inter, sans-serif; font-size: 12.5px; color: #8b98a1; line-height: 1.5; }
.dsg-ex { margin-top: 14px; background: #f7f7ff; border: 1px solid #e9e9fc; border-radius: 15px; padding: 13px 15px; }
.dsg-ex-label { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: .16em; color: #9fb0ad; }
.dsg-ex p { margin: 7px 0 0; font-family: Inter, sans-serif; font-size: 14.5px; line-height: 1.6; color: #22303a; }
.dsg-dict-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 14px; }
.dsg-chip { font-size: 11.5px; color: #33404a; background: #f3f3ff; border: 1px solid #e5e5fa; border-radius: 999px; padding: 5px 11px; }
.dsg-next { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 10px; letter-spacing: .08em; color: #a4b1b9; }
.dsg-dict-skel { padding: 8px 2px 4px; display: grid; gap: 10px; }
.dsg-dict-skel i { display: block; height: 10px; border-radius: 6px; background: linear-gradient(90deg,#eef3f5,#f8fafb); }
.dsg-dict-skel i:nth-child(1) { width: 42%; }
.dsg-dict-skel i:nth-child(2) { width: 78%; }
.dsg-dict-skel i:nth-child(3) { width: 64%; }
.dsg-dict-skel p { margin: 0; font-size: 13px; color: var(--muted); }

.dsg-stats { border-block: 1px solid var(--line); background: linear-gradient(180deg,#fff,#fcfdfd); }
.dsg-stats-row { display: grid; grid-template-columns: repeat(2,1fr); }
.dsg-stat { display: flex; align-items: center; gap: 14px; padding: 20px 16px; border-inline-start: 1px solid var(--line); }
.dsg-stat:nth-child(odd) { border-inline-start: 0; }
.dsg-stat-ico { width: 38px; height: 38px; border-radius: 12px; background: var(--lavender); display: grid; place-items: center; color: var(--t); flex: none; }
.dsg-stat strong { display: block; font-size: 16px; font-weight: 700; color: var(--navy); }
.dsg-stat span { display: block; margin-top: 3px; font-size: 12.5px; color: var(--muted); }

.dsg-section { padding: 64px 0 8px; }
.dsg-section-tight { padding: 36px 0 8px; }
.dsg-sec-head { max-width: 640px; margin: 0 auto 32px; text-align: center; }
.dsg-h2, .dsg-sec-head h2 { margin: 0; font-size: clamp(26px, 3.1vw, 36px); line-height: 1.28; font-weight: 800; letter-spacing: -.01em; color: var(--navy); }
.dsg-sec-head p { margin: 12px 0 0; color: var(--muted); font-size: 15.5px; line-height: 1.7; }

.dsg-cards { display: grid; gap: 20px; }
.dsg-card { position: relative; isolation: isolate; display: grid; grid-template-columns: 1fr; gap: 12px; border-radius: 24px; padding: 26px 26px 0; min-height: 250px; overflow: hidden; transition: transform .3s cubic-bezier(.22,.7,.25,1), box-shadow .3s ease; }
.dsg-card:hover { transform: translateY(-4px); box-shadow: 0 30px 60px -44px rgba(13,59,94,.55); }
.dsg-card-copy h3 { margin: 0 0 8px; font-size: 24px; line-height: 1.3; font-weight: 800; color: var(--navy); }
.dsg-card-copy p { margin: 0 0 18px; color: var(--muted); font-size: 16px; line-height: 1.6; }
.dsg-card-copy { padding-bottom: 26px; }
.dsg-card-bg { position: absolute; inset: 0; z-index: -1; }
.dsg-card-art { width: 100%; display: block; align-self: end; margin-inline: -8px; mix-blend-mode: multiply; }

.dsg-skills { display: grid; gap: 18px; }
.dsg-skill { position: relative; isolation: isolate; border: 1px solid var(--line); border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 12px; transition: transform .3s cubic-bezier(.22,.7,.25,1), border-color .3s ease; }
.dsg-skill:hover { transform: translateY(-3px); border-color: var(--line-2); }
.dsg-skill-top { display: flex; align-items: center; justify-content: space-between; }
.dsg-skill-head { display: flex; align-items: center; gap: 10px; }
.dsg-skill-ar { font-size: 19px; font-weight: 700; color: var(--navy); }
.dsg-skill-bg { position: absolute; inset: 0; z-index: -1; border-radius: 22px; }
.dsg-skill-art { width: 100%; aspect-ratio: 1 / 1; object-fit: contain; border-radius: 14px; background: transparent; mix-blend-mode: multiply; }
.dsg-skill p { margin: 0; font-size: 13px; line-height: 1.65; color: var(--muted); }

.dsg-band { margin-top: 40px; border: 1px solid var(--line); border-radius: 28px; background: radial-gradient(80% 120% at 50% 0%, rgba(87,83,201,.10), rgba(255,255,255,0) 68%), var(--lavender); padding: 44px 28px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.dsg-band h3 { margin: 0; font-size: clamp(24px, 3vw, 32px); font-weight: 800; color: var(--navy); }
.dsg-band p { margin: 0; color: var(--muted); font-size: 15px; }

.dsg-sent { background: #fff; border: 1px solid var(--line-2); border-radius: 22px; padding: 20px; box-shadow: 0 34px 60px -54px rgba(13,59,94,.6); }
.dsg-sent-label { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: .18em; text-transform: uppercase; color: #9fb0ad; }
.dsg-sent-prompt { margin-top: 8px; font-size: 18px; font-weight: 700; color: #1f2b33; line-height: 1.6; }
.dsg-answer { margin-top: 14px; min-height: 86px; border-radius: 15px; padding: 12px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px; }
.dsg-answer.is-empty { border: 1.5px dashed #d8e3e6; background: #fbfdfd; }
.dsg-answer.is-right { border: 1.5px solid rgba(15,138,95,.4); background: #eefaf3; }
.dsg-answer.is-wrong { border: 1.5px solid rgba(229,72,77,.4); background: #fdf2f2; }
.dsg-ghost { font-size: 13px; color: #a9b6bd; padding: 6px 2px; }
.dsg-bank { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; }
.dsg-tok { font-family: Inter, sans-serif; font-size: 14.5px; font-weight: 500; padding: 10px 13px; border-radius: 11px; border: 1px solid #dbe5e8; background: #fff; color: #22303a; cursor: pointer; transition: border-color .2s, transform .15s; }
.dsg-tok:hover { border-color: rgba(87,83,201,.55); }
.dsg-tok:active { transform: scale(.97); }
.dsg-fb { margin-top: 14px; }
.dsg-fb h3 { margin: 0; font-size: 14.5px; font-weight: 700; }
.dsg-fb.is-right h3 { color: #0f8a5f; }
.dsg-fb.is-wrong h3 { color: #c0393d; }
.dsg-fb-sentence { margin: 8px 0 0; font-family: Inter, sans-serif; font-size: 14.5px; line-height: 1.6; color: #22303a; }
.dsg-fb-note { margin: 6px 0 0; font-size: 12.5px; color: #6b7780; }
.dsg-sent-actions { display: flex; align-items: center; gap: 12px; margin-top: 16px; flex-wrap: wrap; }
.dsg-sent-hint { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 10px; letter-spacing: .08em; color: #a4b1b9; }

.dsg-footer { border-top: 1px solid var(--line); margin-top: 40px; }
.dsg-footer-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-block: 22px; }
.dsg-footer-nav { display: flex; flex-wrap: wrap; color: var(--muted); font-size: 14px; }
.dsg-footer-nav a { padding-inline: 14px; border-inline-start: 1px solid var(--line); }
.dsg-footer-nav a:first-child { border: 0; padding-inline-start: 0; }
.dsg-footer-nav a:hover { color: var(--t); }

@media (min-width: 720px) {
  .dsg-hero-grid { grid-template-columns: 1.02fr .98fr; padding-block: 24px 8px; }
  .dsg-stats-row { grid-template-columns: repeat(4,1fr); }
  .dsg-stat:nth-child(odd) { border-inline-start: 1px solid var(--line); }
  .dsg-stat:nth-child(1) { border-inline-start: 0; }
  .dsg-cards { grid-template-columns: repeat(2,1fr); }
  .dsg-card { grid-template-columns: 1fr 1.05fr; gap: 16px; }
  .dsg-card-art { margin-block: 8px -2px; }
  .dsg-skills { grid-template-columns: repeat(4,1fr); }
  .dsg-section { padding: 72px 0 8px; }
  .dsg-section-tight { padding: 44px 0 8px; }
}

@media (max-width: 719px) {
  .dsg-hero { padding: 32px 0 24px; }
  .dsg-hero-copy h1 { font-size: 32px; }
  .dsg-hero-copy p { font-size: 15.5px; }
  .dsg-dict-card { padding: 14px 14px 13px; border-radius: 20px; }
  .dsg-hw { font-size: 26px; }
  .dsg-ar-mean { font-size: 17px; }
  .dsg-sent-prompt { font-size: 16px; }
  .dsg-answer { min-height: 78px; }
}
`;
