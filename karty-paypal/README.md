# Whisper Cards — PayPal edition

Independent copy of karty-podskazhut. The original project remains in its own folder.

## Checkout

The offer links to `/pay`. The server creates a $1 USD PayPal order, associates it with an HttpOnly browser cookie, and returns the buyer to `/api/paypal/return`. The return handler verifies the order with PayPal and captures approved orders. Only a completed $1 USD capture for this browser grants access. The browser opens `/r/` and starts one reading. Existing reading session controls remain in place.

Repeated callbacks use the same PayPal capture request ID and reading token. A database unique constraint permits one reading per order. After a network or database failure, refresh the same return URL in the same browser to retry. If the browser cookie has been lost, an administrator can verify the payment and handle recovery manually. A provider webhook is not required for this browser-return flow. A buyer who closes the payment window must return to the PayPal return URL to fulfill the order.

## Hosting settings

- `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`: REST app credentials for your PayPal Business account. Keep both server-side.
- `PAYPAL_ENV`: `sandbox` for tests, `live` for real payments. Defaults to sandbox.
- `APP_ORIGIN`: the new deployment HTTPS origin, without a path.
- `TAROT_DATABASE_URL` or fallback `DATABASE_URL`: persistent PostgreSQL. Use a separate database for this copy.
- `ADMIN_KEY`: protects manual issuance at `/make`.

Run `npm ci`, `npm run build`, `npm run typecheck`. Deploy with the project root set to `karty-paypal`. Build applies migrations. Payment creation and capture require a working persistent database. No real payment has been tested in this environment.

This edition uses PayPal directly, independently of pay-platform-woad.vercel.app. That existing payment platform continues to deliver through Telegram. Card guest checkout availability is determined by PayPal. The app does not guarantee guest checkout for every buyer.

## Checks

`node --experimental-strip-types --test src/lib/paypal.test.ts`

Test sandbox approval, cancellation, pending capture, refresh after capture, a second browser, and a completed reading before enabling live payments.
