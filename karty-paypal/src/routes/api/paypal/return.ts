import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/paypal/return')({
  server: { handlers: { GET: async ({ request }) => {
    const { finishCheckout } = await import('@/lib/paypal.server');
    return finishCheckout(request);
  } } },
});
