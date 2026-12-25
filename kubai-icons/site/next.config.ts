import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { DOWNLOADS_FALLBACK, fetchDownloads, fetchStars } from "./src/lib/site";

// Static export. BASE_PATH is set only when the site is served from a sub-path.
const basePath = process.env.BASE_PATH ?? "";

export default async function config(phase: string): Promise<NextConfig> {
  const [stars, downloads] = await Promise.all([
    fetchStars({ signal: AbortSignal.timeout(5000) }),
    fetchDownloads({ signal: AbortSignal.timeout(5000) }),
  ]);
  if (!downloads) console.warn("npm downloads could not be read; using the saved counts.");
  const { total, week } = downloads ?? DOWNLOADS_FALLBACK;
  return {
    // The dev server runs without the export mode. With it, a path outside a route's
    // generateStaticParams() fails with an error where the not-found page belongs. Every such
    // route sets dynamicParams to false, so without it these paths get the not-found page.
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
    env: {
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_PUBLIC_GITHUB_STARS: String(stars ?? ""),
      // When the count above was read, so the page can tell whether a visitor's saved count is older.
      NEXT_PUBLIC_GITHUB_STARS_AT: stars === null ? "" : String(Date.now()),
      NEXT_PUBLIC_NPM_DOWNLOADS: `${total},${week}`,
    },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}
