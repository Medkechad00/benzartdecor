import type { NextConfig } from "next";
import { localComponentReview } from "./lib/publication";
const live =
  process.env.SITE_LIVE === "true" && process.env.VERCEL_ENV !== "preview";
const project = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).origin
  : "";
const config: NextConfig = {
  ...(localComponentReview(process.env) && {
    distDir: ".local/next-component-review",
    typescript: { tsconfigPath: "tsconfig.component-review.json" },
  }),
  experimental: { globalNotFound: true },
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  images: { qualities: [75, 85], formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      ["/en/dining-table-dimensions/", "/en/guides/dining-table-dimensions/"],
      ["/en/coffee-table-dimensions/", "/en/guides/coffee-table-dimensions/"],
      ["/ar/maqasat/", "/ar/adilla/maqasat/"],
      ["/ar/maqasat-tawilat-qahwa/", "/ar/adilla/maqasat-tawilat-qahwa/"],
      ["/dimensions-table-a-manger/", "/guides/dimensions-table-a-manger/"],
      ["/dimensions-table-basse/", "/guides/dimensions-table-basse/"],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "form-action 'self'",
      "img-src 'self' data: blob: https://www.google-analytics.com",
      "font-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' " +
        (process.env.NODE_ENV === "development" ? "'unsafe-eval' " : "") +
        "https://www.googletagmanager.com",
      "connect-src 'self' " +
        project +
        " https://*.google-analytics.com https://*.analytics.google.com " +
        (process.env.NODE_ENV === "development" ? "ws:" : ""),
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          ...(!live
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        source: "/dashboard/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};
export default config;
