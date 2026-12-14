import { statSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { localComponentReview, localReview } from "./lib/publication";
const live =
  process.env.SITE_LIVE === "true" && process.env.VERCEL_ENV !== "preview";
const project = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).origin
  : "";
const config: NextConfig = {
  // The isolated audit can avoid persistent caches when the workstation disk is constrained.
  webpack(webpackConfig, { webpack }) {
    if (process.env.BENZART_AUDIT_NO_CACHE === "true" && localReview({ ...process.env, SITE_LIVE: "false" })) webpackConfig.cache = false;
    if (process.env.BENZART_BUILD_TARGET === "cloudflare") {
      webpackConfig.plugins.push(new webpack.NormalModuleReplacementPlugin(
        /(?:^@\/app\/|[\\/]app[\\/])cloudflare-fonts\.css$/,
        resolve(".local/cloudflare/public-fonts.css"),
      ));
      webpackConfig.plugins.push(new webpack.NormalModuleReplacementPlugin(
        /[\\/]lib[\\/]public-image-sources\.json$|^\.\/public-image-sources\.json$/,
        resolve(".local/cloudflare/public-image-sources.json"),
      ));
      webpackConfig.plugins.push(new webpack.NormalModuleReplacementPlugin(
        /(?:^@\/lib\/|[\\/]lib[\\/])image-reencode(?:\.ts)?$/,
        resolve("lib/image-reencode.cloudflare.ts"),
      ));
      console.log("Benzart image processor: Cloudflare Images");
    }
    return webpackConfig;
  },
  ...(localComponentReview(process.env) && {
    distDir: ".local/next-component-review",
    typescript: { tsconfigPath: "tsconfig.component-review.json" },
  }),
  experimental: { globalNotFound: true },
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  images: { qualities: [75, 85], formats: ["image/avif", "image/webp"],
    ...(process.env.BENZART_BUILD_TARGET === "cloudflare" ? { loader: "custom" as const, loaderFile: "./lib/cloudflare-public-image-loader.ts" } : {}) },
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
export default function nextConfig(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD && process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
    const missingFonts = [
      "public/fonts/champagne-regular.ttf",
      "public/fonts/champagne-bold.ttf",
    ].filter((path) => {
      const file = statSync(path, { throwIfNoEntry: false });
      return !file?.isFile() || file.size === 0;
    });
    if (missingFonts.length) {
      throw new Error(
        "NEXT_PUBLIC_LICENSED_FONTS=true requiert les deux fichiers Champagne & Limousines. " +
        "Fichiers absents ou vides (" + missingFonts.join(", ") + ").",
      );
    }
  }
  return config;
}
