import { createFileRoute } from '@tanstack/react-router';
import { PageFrame, useReadingLang } from '@/components/language';
export const Route = createFileRoute('/pay')({
  validateSearch: (search: Record<string, unknown>) => ({ error: search.error === '1', cancelled: search.cancelled === '1' }),
  component: PaymentPage,
});
function PaymentPage() {
  const { lang, setLang } = useReadingLang();
  const he = lang === 'he';
  const { error, cancelled } = Route.useSearch();
  return <PageFrame lang={lang} onLang={setLang}>
    <section className="mx-auto max-w-xl text-center">
      <h1 className="font-display text-4xl">{he ? 'פריסת טארוט — $1' : 'Расклад Таро — 1 $'}</h1>
      <p className="mt-6 text-lg">{he ? 'אחרי אישור התשלום, הפריסה תיפתח כאן בדפדפן.' : 'После подтверждения оплаты расклад откроется здесь, в браузере.'}</p>
      {(error || cancelled) && <p role="alert" className="mt-4">{he ? 'התשלום לא הושלם. אפשר לנסות שוב.' : 'Оплата не завершена. Можно попробовать снова.'}</p>}
      <form method="post" action="/api/paypal/checkout" className="mt-6">
        <button className="min-h-14 w-full rounded-full bg-gold px-6 text-xl font-semibold text-ink" type="submit">{he ? 'תשלום $1 באמצעות PayPal' : 'Оплатить 1 $ через PayPal'}</button>
      </form>
      <p className="mt-4 text-sm">{he ? 'אפשרויות התשלום בכרטיס מוצגות בהתאם לזמינות ב-PayPal.' : 'Возможность оплаты картой зависит от доступных вариантов PayPal.'}</p>
    </section>
  </PageFrame>;
}
