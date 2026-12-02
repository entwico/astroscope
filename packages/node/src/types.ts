import type { ExcludePattern } from './excludes/index.js';

export interface NodeBootOptions {
  /**
   * Path to the boot file relative to the project root.
   * @default "src/boot.ts" (or "src/boot/index.ts" if present)
   */
  entry?: string | undefined;

  /**
   * Restart the dev server when the boot file (or any of its dependencies) changes.
   * Dev-only — has no effect in production.
   * @default true
   */
  watch?: boolean | undefined;
}

/**
 * Structurally compatible with `ProbePaths` from `health-probes`.
 */
export interface HealthProbePaths {
  live?: string | undefined;
  startup?: string | undefined;
  ready?: string | undefined;
  health?: string | undefined;
}

export interface NodeHealthOptions {
  /**
   * Host to bind the health server to.
   * Falls back to the `HEALTH_HOST` env var, then `'0.0.0.0'` for kubelet probes
   */
  host?: string | undefined;

  /**
   * Port to bind the health server to.
   * Falls back to the `HEALTH_PORT` env var, then `9090`.
   */
  port?: number | undefined;

  /**
   * Custom paths for probe endpoints.
   * @default K8sPaths (from health-probes)
   */
  paths?: HealthProbePaths | undefined;
}

export interface NodeLoggingOptions {
  /**
   * Paths excluded from request logging. Replaces the default
   * (`RECOMMENDED_EXCLUDES`) entirely when provided.
   */
  exclude?: ExcludePattern[] | undefined;

  /**
   * Extended request logging: query string, headers, client address.
   * May capture sensitive data (auth tokens, PII in query strings).
   * @default false
   */
  extended?: boolean | undefined;

  /**
   * Also log requests in dev at the connect level. Off by default — astro's
   * dev server already narrates requests; the `log` proxy works regardless.
   * @default false
   */
  dev?: boolean | undefined;
}

export interface NodePrometheusOptions {
  /**
   * Host to bind the Prometheus reader to.
   * Falls back to the `OTEL_EXPORTER_PROMETHEUS_HOST` env var, then `'0.0.0.0'`.
   */
  host?: string | undefined;

  /**
   * Port for the Prometheus reader.
   * Falls back to the `OTEL_EXPORTER_PROMETHEUS_PORT` env var, then `9464`.
   */
  port?: number | undefined;
}

export interface NodeTelemetryOptions {
  /**
   * Paths excluded from request tracing and metrics. Replaces the default
   * (`RECOMMENDED_EXCLUDES`) entirely when provided.
   */
  exclude?: ExcludePattern[] | undefined;

  /**
   * Prometheus metrics reader on its own port; `false` disables it.
   * @default { host: '0.0.0.0', port: 9464 }
   */
  prometheus?: NodePrometheusOptions | false | undefined;

  /**
   * Also start the telemetry SDK in dev (once per process). Off by default —
   * several apps share localhost and would fight over the Prometheus port.
   * @default false
   */
  dev?: boolean | undefined;
}

export interface NodeOptions {
  /**
   * Boot lifecycle configuration. The boot file's `onStartup` runs before the
   * server starts listening; `onShutdown` runs on SIGTERM/SIGINT after in-flight
   * requests drained. Set to `false` to disable the lifecycle entirely.
   *
   * When left at the default and no boot file exists, the lifecycle is skipped.
   */
  boot?: NodeBootOptions | false | undefined;

  /**
   * Request logging at the native handler (real status, response size,
   * aborted-vs-completed) plus the request-scoped `log` proxy exported from
   * `@astroscope/node/log`. Enabled by default in production; `false` disables
   * request logging (the `log` proxy keeps working).
   */
  logging?: NodeLoggingOptions | false | undefined;

  /**
   * Platform telemetry: server spans and request metrics at the native
   * handler, fetch instrumentation via undici, runtime + host metrics, and a
   * Prometheus reader. Trace exporters are driven by standard `OTEL_*` env
   * vars. Enabled by default in production, off in dev; `false` disables.
   */
  telemetry?: NodeTelemetryOptions | false | undefined;

  /**
   * Kubernetes-style health probes served on a separate port, driven around the
   * boot lifecycle (live before startup, ready after listen, draining on shutdown).
   * Enabled by default in production (never active in dev); set to `false` to disable.
   */
  health?: NodeHealthOptions | false | undefined;

  /**
   * CSRF protection: rejects cross-origin POST/PUT/PATCH/DELETE requests by
   * comparing the Origin header against the request origin. Replaces Astro's
   * built-in `security.checkOrigin` (which supports no exclusions).
   * Enabled by default; set to `false` to keep Astro's built-in behavior.
   */
  csrf?: false | { exclude?: ExcludePattern[] | undefined } | undefined;

  /**
   * Island dependency preloading: streams html responses through a rewriter that
   * emits `modulepreload` links (and preload data for deferred islands, fired by a
   * small gate runtime with the directive's own scheduling) for each island's
   * chunk closure, removing the hydration request waterfall. Production-only —
   * dev has no chunk graph. Set to `false` to disable the preloading; the chunk
   * manifest is still built and the islands middleware stays active for packages
   * that deliver data per island or per document through its emitter seams
   * (`@astroscope/i18n`, `@astroscope/wormhole`).
   */
  islands?: false | undefined;

  /**
   * Module warmup: every page, the middleware, the actions and the session
   * driver are imported before the port opens, so no request pays an import and
   * a module that cannot be imported fails the boot instead of its first
   * request. Set to `false` to load each module on its first request instead:
   * the server is ready sooner and holds only the modules that were asked for,
   * at the price of a slower first hit per route and of an import error that
   * surfaces only when that route is requested.
   */
  warmup?: false | undefined;

  /**
   * On-demand image processing (`astro:assets` through the `/_image`
   * endpoint). `'auto'`: enabled only when the astro config sets an
   * `image.service` other than astro's default sharp (an explicit
   * `sharpImageService()` is indistinguishable from the default, use `'on'`);
   * otherwise processing is disabled — any
   * `<Image>`/`getImage()` use throws with an explanation and `/_image`
   * answers 404, as if the endpoint did not exist. `'on'` keeps astro's default sharp service; `'off'` disables
   * even over an explicit `image.service`. Off unless configured because the
   * sharp endpoint is an on-demand decode+encode amplification surface most
   * SSR apps (serving pre-generated variants) don't need.
   * @default 'auto'
   */
  imageService?: 'on' | 'off' | 'auto' | undefined;

  /**
   * Maximum request body size in bytes, for every request astro handles: a body announced
   * larger is refused with 413 before anything reads it, a chunked one is cut off at the limit
   * while being read. Native mounts are not covered. `0` or `Infinity` disables the limit.
   * @default 1048576 (1 MiB, astro's own default for action bodies)
   */
  bodySizeLimit?: number | undefined;

  /**
   * Query parameters whose values are redacted in the server spans' `url.query`
   * and in extended request logs, matched case-sensitively. Replaces the
   * default (`OTEL_REDACTED_QUERY_PARAMS`, the signed-url credentials
   * OpenTelemetry's semantic conventions name) entirely when provided; spread
   * it to add a site's own secrets, an oauth `code`, a reset `token`.
   */
  redactedQueryParams?: string[] | undefined;

  /**
   * How long to wait (ms) for in-flight requests to finish on shutdown before
   * remaining connections are closed forcefully. The same bound applies to
   * `onShutdown` and the telemetry flush, each: a phase exceeding it is logged
   * as an error and the process exits anyway.
   * @default 10000
   */
  shutdownTimeout?: number | undefined;

  /**
   * How long (ms) an idle keep-alive connection stays open. Must exceed the
   * idle timeout of the reverse proxy in front, or the proxy reuses a
   * connection node is closing and answers 502: traefik keeps backend
   * connections 90 s, nginx and ingress-nginx 60 s, the cloud balancers 60 s.
   * Node's `headersTimeout` is set one second above it.
   * @default 120000
   */
  keepAliveTimeout?: number | undefined;
}

/**
 * Resolved configuration embedded into the build via the config virtual module.
 */
export interface RuntimeOptions {
  host: string;
  port: number;
  client: string;
  server: string;
  bodySizeLimit: number;
  shutdownTimeout: number;
  keepAliveTimeout: number;
  warmup: boolean;
  redactedQueryParams: string[];
  health: false | { host?: string | undefined; port?: number | undefined; paths?: HealthProbePaths | undefined };
  logging: false | { exclude: ExcludePattern[]; extended: boolean };
  telemetry:
    false | { exclude: ExcludePattern[]; prometheus: false | { host?: string | undefined; port?: number | undefined } };
}
