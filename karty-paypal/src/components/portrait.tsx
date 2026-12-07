import { useState } from "react";
import { COPY, type Lang } from "@/data/copy";

const SRC = "/assets/fortune_teller.jpg";

type Props = {
  className?: string;
  detailed?: boolean;
  lang?: Lang;
};

export function Portrait({ className = "", detailed = false, lang = "ru" }: Props) {
  const [missing, setMissing] = useState(false);
  const text = COPY[lang];

  if (missing) {
    if (!detailed) {
      return (
        <div
          className={`${className} grid place-items-center bg-wine-soft font-display text-gold`}
          aria-hidden="true"
        >
          {lang === "he" ? "ק" : "К"}
        </div>
      );
    }
    return (
      <div
        className={`${className} flex items-center justify-center bg-wine-soft p-5 text-center text-sm leading-relaxed text-cream`}
        role="img"
        aria-label={text.portraitMissingLabel}
      >
        {text.portraitMissing}
      </div>
    );
  }

  return (
    <img
      src={SRC}
      alt={text.portraitAlt}
      className={className}
      onError={() => setMissing(true)}
    />
  );
}