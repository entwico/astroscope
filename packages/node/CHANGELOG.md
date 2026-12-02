# @astroscope/node

## 5.1.0

### Minor Changes

- a77bc80: warmup can be disabled via option

## 5.0.3

### Patch Changes

- fc8799b: dev: a boot that fails turns open pages into the holding page with the error, and the holding page no longer reloads in a loop while a change is debounced
- fc8799b: error answers for static files (`416`, `412`, `500`) no longer carry the file's `Content-Length`, `Content-Encoding`, `ETag` and immutable `Cache-Control`, and a `416` has its `Content-Range`
- fc8799b: `TRACE` and `TRACK` requests are answered with `405` instead of `500`

## 5.0.2

### Patch Changes

- 3cf97be: trim the readme to the api and document previously missing options and defaults
- 3cf97be: update dependencies

## 5.0.1

### Patch Changes

- 279f39a: `@opentelemetry/api` 1.10 is required, as the sdk line in use needs; a lockfile that kept 1.9 failed the build on a missing `logs` export

## 5.0.0

### Major Changes

- bdbf485: requests to action paths astro cannot resolve are recorded as `unknown` in `astro.action.duration` and the span name, instead of minting a series per path
- bdbf485: every package of this release is a major: the audit behind it changed behaviour applications may have relied on, so read the entries before upgrading
- bdbf485: idle keep-alive connections stay open 120 s by default, above the idle timeout of traefik, nginx and the cloud balancers, so a proxy no longer reuses a connection node is closing; `keepAliveTimeout` sets it
- bdbf485: `shutdownTimeout` also bounds `onShutdown` and the telemetry flush: a hanging phase is logged and the process exits instead of waiting for the orchestrator to kill it

### Minor Changes

- bdbf485: server spans and extended request logs redact the values of sensitive query parameters, by default the signed-url credentials of the OpenTelemetry conventions (`OTEL_REDACTED_QUERY_PARAMS`); `redactedQueryParams` sets the list

### Patch Changes

- bdbf485: guard input reads a repeated form field like actions do, the first value, and a guard reading input runs again for a different input within the same request
- bdbf485: head emissions are inserted before the real `</head>` (never before head-like text inside a script or comment, `<header>` is not the head) and the islands rewriter never injects inside `<script>`/`<style>` within inline svg or mathml
- bdbf485: `islands: false` no longer withholds the per-island data of `@astroscope/wormhole` and `@astroscope/i18n`; it switches off the preloading only
- bdbf485: native mounts match the request path with dot segments resolved, the same path astro routes on
- bdbf485: `rateLimit` drops expired windows as new ones start instead of rescanning every bucket per new key under load
- bdbf485: a render that rejects outright, or a response node refuses to write, answers 500 instead of leaving the client waiting until the request timeout
- bdbf485: the static handler never redirects: the trailing-slash setting is enforced by the path redirect ahead of it, which refuses paths browsers resolve against another host
- bdbf485: pre-compressed variants are served for directory indexes, extension-less pages of `build.format: 'file'` and percent-encoded file names, and never for an encoding the request refuses with `q=0`

## 4.2.0

### Minor Changes

- 8a72776: `isScriptEntry(facadeModuleId)` on `@astroscope/node/islands`: whether a client chunk is a script entry rather than an island

### Patch Changes

- 8a72776: `imageService: 'auto'` keeps processing on for astro 7.4's split `image.service` (`{ build, runtime }`)
- 8a72776: OpenTelemetry dependencies on the 0.300 sdk line (api 1.10, core 3); a site whose server build inlines the api needs rolldown 1.2.14 or newer in its lockfile

## 4.1.0

### Minor Changes

- 6ca871e: files served from the client dir carry the `static` route label in logs, metrics and spans

## 4.0.0

### Major Changes

- 2f9f809: `bodySizeLimit` defaults to 1 MiB and applies to every request, in dev too; a larger body is refused with 413

### Minor Changes

- 2f9f809: new `@astroscope/node/guards`: guards for actions (`defineAction` with `guards`), endpoints (`defineRoute`) and pages (`guard(Astro, [...])`) that deny or narrow `locals`, `createGuardMiddleware` for whole areas, and the stock `rateLimit` guard
- 2f9f809: a wrong trailing slash redirects to the canonical path like duplicate slashes, in dev too; both redirects carry their own route label (`duplicate-slashes`, `trailing-slash`)

## 3.1.2

### Patch Changes

- 22ac182: keep `astro check`, `astro sync` and `astro build` from breaking island hydration on a running `astro dev` server

## 3.1.1

### Patch Changes

- f148fbe: add `charset=utf-8` on transformed html pages and insert document emitter head content at the end of `<head>`

## 3.1.0

### Minor Changes

- 8aa494d: `getRequestRouteData` accepts the api context, which stays valid across `next(url)` rewrites

### Patch Changes

- 8aa494d: the islands middleware keeps telling pages from html-returning endpoints apart on pages served through a `next(url)` rewrite

## 3.0.0

### Major Changes

- b936e21: SSR effect stripping removed — use `@astroscope/react` in place of `@astrojs/react` to keep it

### Minor Changes

- b936e21: `/_i18n/` translation chunk requests are excluded from request logging, telemetry and the platform middlewares by default (`ASTRO_STATIC_EXCLUDES`)
- b936e21: a render that fails after the response started is logged with its route, the completion line reads `request truncated`, the server span carries `astro.response.truncated` and `astro.render.failures` counts it
- b936e21: the islands manifest records which islands each route hydrates

### Patch Changes

- b936e21: requests whose path carries duplicate slashes (`//weine`, `/seminare///x`) redirect to the collapsed path (301, 308 for non-GET)
- b936e21: `http.server.request.duration` and `astro.action.duration` use the semconv bucket boundaries (5 ms – 10 s) — latency panels built on them will read differently
- b936e21: island preloading: html rewriting is faster

## 2.1.1

### Patch Changes

- fc9307f: remove path stripping
- fc9307f: fix `client:visible` gates

## 2.1.0

### Minor Changes

- f8e5fb6: island emitters can contribute `imports` — data-module urls the deferred gate `import()`s eagerly when a directive fires

### Patch Changes

- 4877152: inline the deferred-islands gate runtime — gates install at parse time instead of losing a round trip to an external script fetch

## 2.0.1

### Patch Changes

- 6f15c19: fix server build leaking build machine paths

## 2.0.0

### Major Changes

- af0a493: island dependency preloading: html responses from page routes and prerendered pages emit modulepreload links for each island's chunk closure, with deferred islands (visible/idle/media) fetched by a small gate runtime that follows the directive's own scheduling; html from endpoint routes (e.g. a proxy catch-all) passes through untouched; disable with `islands: false`
- af0a493: image processing is now off unless configured: when the astro config leaves `image.service` at its default, any `astro:assets` use (`<Image>`, `getImage()`, markdown images) throws with an explanation and `/_image` answers 404 — in SSR the on-demand sharp endpoint is an abuse-prone amplification surface most apps don't need. Control via the new `imageService: 'on' | 'off' | 'auto'` adapter option: `'on'` keeps astro's sharp service, `'off'` forces off, `'auto'` (default) follows whether `image.service` is set

### Minor Changes

- af0a493: new `@astroscope/node/islands` API for integrations: `registerIslandEmitter` and `registerDocumentEmitter` contribute per-island preload links/scripts and per-document content to the html streaming pass (used by `@astroscope/i18n` and `@astroscope/wormhole`)

## 1.4.0

### Minor Changes

- 5ec1917: startup now fails when a server module cannot be imported during warmup
- 42e84ba: dev server now pre-optimizes and warms hydrated island dependencies, preventing "Outdated Optimize Dep" hydration failures

### Patch Changes

- 42e84ba: update deps

## 1.3.0

### Minor Changes

- 638d8be: add `overrideRequestRoute` for observability overrides

## 1.2.2

### Patch Changes

- cbe0235: log a `starting` line at boot and rename the shutdown log from `draining` to `shutdown initiated`

## 1.2.1

### Patch Changes

- cf035ea: no longer exclude favicon/robots/sitemap paths from request logging and tracing by default

## 1.2.0

### Minor Changes

- 8e43e05: request traces include a response:first-byte child span and a ttfb attribute

### Patch Changes

- 8e43e05: request traces no longer parent under the startup trace

## 1.1.0

### Minor Changes

- 75a3b38: serve HTTPS when SERVER_CERT_PATH and SERVER_KEY_PATH are set

## 1.0.1

### Patch Changes

- fc8bbe8: load env files before the boot module graph is evaluated

## 1.0.0

### Major Changes

- 8eda3c5: initial release: node adapter with built-in boot lifecycle, warmup, health probes, CSRF protection, build tweaks and pre-compressed static serving

### Minor Changes

- 8eda3c5: embed the boot lifecycle and dev restart machinery — replaces `@astroscope/boot` (`BootContext` is now exported from `@astroscope/node`, boot events from `@astroscope/node/events`)
- 8eda3c5: add native mounts (`mountNativeHandler` from `@astroscope/node/native`): raw `(req, res)` handlers dispatched before static/astro, identical in dev and prod — for `oidc-provider` and other http-native libraries
- 8eda3c5: add `getBootContext()` at `@astroscope/node/boot` — read the running server's boot context (incl. `dev`) from any server code without threading it through
- 8eda3c5: embed exclude patterns at `@astroscope/node/excludes` (matching via `@entwico/dash/match`, adds `suffix`/`includes` pattern types) — replaces the removed `@astroscope/excludes`
- 8eda3c5: embed request logging and OpenTelemetry: `log` proxy at `@astroscope/node/log` with early-log buffering, request logging and server spans at the native handler, platform telemetry defaults (undici fetch instrumentation, runtime/host metrics, Prometheus reader), and auto-detected entry files (`src/config.ts`, `src/instrumentation.ts`, `src/log.ts`) — replaces `@astroscope/pino` and `@astroscope/opentelemetry`
