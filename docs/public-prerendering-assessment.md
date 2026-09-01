# Public prerendering assessment

Ahmed LMS remains a client-rendered React application. Client-side metadata improves navigation and browser behavior, but some social and search crawlers do not execute JavaScript reliably.

The production build therefore prerenders stable, data-independent public routes: courses, bundles, about, FAQ, contact, terms, and privacy. The Laravel sitemap supplies live course and bundle URLs.

Dynamic course and bundle detail pages cannot be accurately prerendered at build time without production catalogue data. Their React pages include canonical metadata and JSON-LD for capable crawlers. Before a high-volume public launch, route these detail URLs through Laravel/SSR or an edge prerender service so title, description, image, availability, and pricing are present in the first HTML response. Never prerender authenticated learner, parent, checkout, or payment pages.

The service worker intentionally excludes API responses, signed media URLs, and authenticated content. It caches only the public shell and static assets. Notes use user-scoped local storage and synchronize after reconnection.
