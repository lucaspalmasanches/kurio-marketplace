# Kurio — NFT Marketplace

[![CI](https://github.com/lucaspalmasanches/kurio-marketplace/actions/workflows/ci.yml/badge.svg)](https://github.com/lucaspalmasanches/kurio-marketplace/actions/workflows/ci.yml)

**English** · [Português](./README.pt-BR.md)

An NFT marketplace in React and TypeScript, built for Jungle Gaming's frontend technical challenge. All data (REST and Socket.IO) is simulated in the browser with MSW, so the demo runs with no backend. The interface is in Brazilian Portuguese.

**Live demo:** https://kurio-marketplace-one.vercel.app

<p align="center">
  <img src="docs/home-desktop.webp" alt="Kurio home page on desktop" width="72%">
  <img src="docs/home-mobile.webp" alt="Kurio home page on mobile, with the bottom navigation bar" width="24%">
</p>

## Highlights

- **Lighthouse, median of 3 runs:** 99 Performance and 100 Accessibility, Best Practices and SEO on desktop; 84 / 100 / 100 / 100 on mobile. Full numbers and test conditions in [`lighthouse/RESULTS.md`](./lighthouse/RESULTS.md).
- **End-to-end tests with Playwright:** 22 scenarios on desktop and mobile (full purchase, idempotent order after a timeout, optimistic rollback, expired session, keyboard-only login, real-time price changes) plus visual regression on 4 screens. GitHub Actions runs the functional suite on every push.
- **A realistic simulated API:** typed REST contracts and Socket.IO events served by MSW, with 15 switchable scenarios such as a slow network, out-of-order responses, server errors, a declined payment and an item selling out at checkout.
- **Resilient state:** the cart and pending orders survive a refresh, duplicate and stale real-time events are ignored and reconciled with REST, and the demo still loads with a clear message when the browser blocks service workers.

<p align="center">
  <img src="docs/nft-detail-desktop.webp" alt="NFT detail page with editions, attributes and the buy button" width="85%">
</p>

## Stack

React · TypeScript · Vite · TanStack Router · TanStack Query · Axios · Socket.IO (client) · Tailwind CSS v4 · shadcn/ui · MSW 2 + @mswjs/socket.io-binding · Playwright · decimal.js · sonner

## Getting started

```bash
npm install
cp .env.example .env               # turns the mocks on
npx playwright install chromium    # only for the E2E tests
npm run dev                        # http://localhost:5173
```

### Environment variables

| Variable | Value | Effect |
|---|---|---|
| `VITE_ENABLE_MOCKS` | `true` | Turns on MSW (REST and Socket.IO). Locally it comes from `.env` (copy `.env.example`); on Vercel and in CI it is set as an environment variable. |

## Demo credentials

| Email | Password |
|---|---|
| ana@kurio.test | Kurio@123 |
| bruno@kurio.test | Kurio@123 |

Coupons: `KURIO10` (10%), `WELCOME` (0.25 ETH) and `EXPIRED10` (expired). Any other code is invalid.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with mocks |
| `npm run build` | Type check and optimized build |
| `npm run preview` | Serves the build |
| `npm run typecheck` | Type check only |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright: build, preview and tests on desktop and mobile |
| `npm run test:e2e:report` | Opens the HTML report (failure traces stay in `test-results/`) |
| `npm run test:visual` | Visual regression (home, NFT detail, cart and payment) |
| `npm run test:visual:update` | Regenerates the baselines after an intentional visual change |
| `npm run lighthouse` | Build and Lighthouse audit (3 runs per page, mobile and desktop), summarized in `lighthouse/RESULTS.md` |
| `npm run images` | Generates the optimized WebP images from the originals in `design/nfts/` |

The visual baselines were generated on Windows, so CI (Linux) runs only the functional suite.

## Mock scenarios

Pick one in the URL (`/?scenario=name`) or in the console (`__kurioMocks.setScenario("name")`). The scenario stays active until you change it; `/?scenario=default` goes back to normal.

| Scenario | What it simulates |
|---|---|
| `default` | Stable network with low, variable latency |
| `slow` | 1.5 to 3 s of latency (skeletons) |
| `out-of-order` | Catalog responses arriving out of order |
| `empty-catalog` | Empty catalog |
| `offline` | Connection failure on every call |
| `server-error` | HTTP 500 on the catalog and the detail page |
| `flaky` | 503 twice, then success |
| `favorites-fail` | Favoriting fails (optimistic rollback) |
| `forbidden` | 403 on the wallets |
| `wallet-rejected` | The wallet refuses the connection at payment |
| `payment-declined` | The order is created and then declined |
| `order-timeout` | The order is created but the response never arrives (recovered through idempotency) |
| `price-change-checkout` | The price changes at checkout (requires a new confirmation) |
| `sold-out-checkout` | The edition sells out at checkout |
| `pending-slow` | The order stays pending for 8 s |

### Console tools (`window.__kurioMocks`)

- `await resetDb()`: restores the full known state (then press F5)
- `listScenarios()` and `getScenario()`
- `expireSessions()`: expires the current session
- `updateNft("emerald-ape-042", { priceEth: "1.50" })`: changes price or availability and emits `nft.updated`
- `replayLastEvent()` and `emitStaleNft(id)`: a duplicate event and a stale event (both must be ignored)
- `dropConnections()`: drops the Socket.IO connection (the client reconnects and reconciles with REST)

## Reproducing failure flows

1. **Price changes with the NFT in the cart:** add an NFT to the cart and run `__kurioMocks.updateNft("emerald-ape-042", { priceEth: "1.50" })`. A notice appears and the summary updates.
2. **Stale quote at checkout:** turn on `price-change-checkout` before confirming. The purchase is blocked until you accept the new values.
3. **Timeout and idempotency:** turn on `order-timeout` and confirm. After the timeout, the client resends with the same key and gets the same order back.
4. **Declined payment:** turn on `payment-declined`. The order ends as declined and the cart is kept.
5. **Expired session:** run `__kurioMocks.expireSessions()` and navigate. The app goes to the login page and returns to the previous screen.
6. **Pending order after a refresh:** turn on `pending-slow`, confirm and reload the page. The same order is resumed.

Architecture, contracts, Lighthouse analysis and known limitations are documented in [ARCHITECTURE.md](./ARCHITECTURE.md) (in Portuguese).
