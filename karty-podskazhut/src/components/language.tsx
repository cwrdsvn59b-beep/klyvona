import { useEffect, useState, type ReactNode } from "react";
import { COPY, isLang, type Lang } from "@/data/copy";

const LANG_KEY = "cards-lang";

export function useReadingLang() {
  const [lang, setLang] = useState<Lang>("ru");
  const [ready, setReady] = useState(false);
  const text = COPY[lang];

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) setLang(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const code = lang === "he" ? "he" : "ru";
    document.documentElement.lang = code;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    document.title = text.title;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang, ready, text.title]);

  return { lang, setLang, text };
}

export function PageFrame({
  lang,
  onLang,
  children,
}: {
  lang: Lang;
  onLang: (lang: Lang) => void;
  children: ReactNode;
}) {
  const text = COPY[lang];
  return (
    <div dir={lang === "he" ? "rtl" : "ltr"} lang={lang === "he" ? "he" : "ru"} className="min-h-screen bg-wine text-cream">
      <div className="mx-auto flex min-h-screen w-full min-w-0 max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-5 flex justify-center gap-2" role="group" aria-label={text.languageLabel}>
          {(
            [
              ["ru", "Русский"],
              ["he", "עברית"],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => onLang(code)}
              className={`min-h-11 rounded-full px-5 text-base ${
                lang === code ? "bg-gold font-semibold text-ink" : "border border-gold text-cream"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {children}
        <footer className="mt-auto pt-10 text-center text-sm leading-relaxed text-mist">{text.footer}</footer>
      </div>
    </div>
  );
}
