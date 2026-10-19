# Ahmed LMS frontend

Production-oriented React/Vite frontend for the LMS.

## Commands

Use Node 20, matching CI and the production container:

```bash
nvm use
```

```bash
npm install
npm run dev
npm run build
npm test
npm run test:e2e
npm run lint
npm run format:check
```

Use `.env.production.example` for production builds and publish only the generated `dist` folder.
The complete release procedure is documented in [`../DEPLOYMENT.md`](../DEPLOYMENT.md).

Local Vite development uses the Laravel API by default. Set `VITE_USE_MOCK_API=true` in
`.env.local` only when doing isolated UI work without the backend. Production builds always use
the API, regardless of that flag. Mock mode intentionally refuses paid checkout.

## Architecture

```text
src/
├── app/                 # application composition, routing, guards and route layouts
├── features/            # business capabilities and their public APIs
│   ├── auth/
│   ├── catalog/
│   ├── commerce/
│   ├── engagement/
│   └── learning/
├── i18n/                # language provider, dictionaries and parity tests
├── pages/               # route-level screens; orchestration only
├── shared/              # business-agnostic API infrastructure, UI and site layout
├── styles/              # cross-cutting styles
└── main.jsx             # browser entry point
```

### Dependency rules

- `app` may compose features, pages and shared modules.
- `pages` consume feature public APIs through `features/<name>/index.js`.
- A feature owns its business state and may depend on `shared`.
- Cross-feature dependencies use the other feature's public API, never its internal `model` files.
- `shared` must not import route pages or feature business state.
- Server state must not be recombined into a general-purpose global context.

The backend contract, including server-authoritative payment confirmation, is documented in
[`API_CONTRACT.md`](./API_CONTRACT.md).

## Real Laravel integration tests

Run the critical browser journeys against an isolated SQLite database and a real Laravel server:

```bash
npm run test:e2e:integration
```

The integration configuration recreates only `backend/database/e2e.sqlite`, disables the mock repository, seeds deterministic testing accounts, and runs serially. It never reads or modifies the development MySQL database.
# ThanawyaLMSFrontend
