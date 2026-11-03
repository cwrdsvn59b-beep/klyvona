import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Ornament } from "@/components/cards";
import { PageFrame, useReadingLang } from "@/components/language";
import { Portrait } from "@/components/portrait";
import { getShopConfig } from "@/lib/access.functions";

export function OfferPage() {
  const { lang, setLang, text } = useReadingLang();
  const load = useServerFn(getShopConfig);
  const [paymentUrl, setPaymentUrl] = useState("");

  useEffect(() => {
    let alive = true;
    load()
      .then((result) => {
        if (alive) setPaymentUrl(result.paymentUrl);
      })
      .catch(() => {
        if (alive) setPaymentUrl("");
      });
    return () => {
      alive = false;
    };
  }, [load]);

  return (
    <PageFrame lang={lang} onLang={setLang}>
      <section>
        <h1 className="text-center font-display text-4xl leading-tight sm:text-5xl">{text.title}</h1>
        <Ornament />
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
          <Portrait
            lang={lang}
            detailed
            className="mx-auto portrait-ratio w-full max-w-sm rounded-3xl object-cover object-top lg:max-w-none"
          />
          <div className="min-w-0">
            <p className="font-display text-xl leading-relaxed text-cream">{text.greeting}</p>
            <p className="mt-6 text-base leading-relaxed">{text.offerDetail}</p>
            <PayLink href={paymentUrl} label={text.payCta} missing={text.payMissing} />
          </div>
        </div>
      </section>
    </PageFrame>
  );
}

export function PayLink({ href, label, missing }: { href: string; label: string; missing: string }) {
  if (!href) return <p className="mt-6 text-sm leading-relaxed text-mist">{missing}</p>;
  return (
    <a
      href={href}
      className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-8 text-lg font-semibold text-ink sm:w-auto"
    >
      {label}
    </a>
  );
}
