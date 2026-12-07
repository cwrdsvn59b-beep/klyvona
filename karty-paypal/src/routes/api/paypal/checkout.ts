import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/paypal/checkout')({
  server: { handlers: { POST: async ({ request }) => {
    const { createCheckout } = await import('@/lib/paypal.server');
    return createCheckout(request);
  } } },
});
