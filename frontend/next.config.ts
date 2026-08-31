import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  // Standalone output is for Docker. Vercel needs the default Next.js output
  // or every route can fall through to the custom 404 page.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  turbopack: {},
  async redirects() {
    return [
      {
        source: "/services",
        destination: "/dashboard/citizen/services",
        permanent: false,
      },
      {
        source: "/services/:id",
        destination: "/dashboard/citizen/service/:id",
        permanent: false,
      },
      {
        source: "/services/:id/apply",
        destination: "/dashboard/citizen/service/:id/apply",
        permanent: false,
      },
      {
        source: "/service/:id/apply",
        destination: "/dashboard/citizen/service/:id/apply",
        permanent: false,
      },
      {
        source: "/applications",
        destination: "/dashboard/citizen/applications",
        permanent: false,
      },
      {
        source: "/applications/track",
        destination: "/dashboard/citizen/applications",
        permanent: false,
      },
      {
        source: "/track",
        destination: "/dashboard/citizen/applications",
        permanent: false,
      },
      {
        source: "/citizen/applications",
        destination: "/dashboard/citizen/applications",
        permanent: false,
      },
      {
        source: "/citizen/profile",
        destination: "/dashboard/citizen/profile",
        permanent: false,
      },
    ];
  },
};

export default withPWA({
  dest: "public",
  register: true,
  disable: process.env.NODE_ENV === "development",
  cacheStartUrl: true,
  dynamicStartUrl: true,
  reloadOnOnline: true,
  workboxOptions: {
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        urlPattern: /^https?:\/\/[^/]+\/api\/services(\/.*)?$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "service-catalog",
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24 * 7,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https?:\/\/[^/]+\/api\/applications(\/.*)?$/i,
        handler: "NetworkFirst",
        options: {
          cacheName: "application-status",
          networkTimeoutSeconds: 4,
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https?:\/\/[^/]+\/api\/applications\/submit$/i,
        handler: "NetworkOnly",
      },
      {
        urlPattern: /^https?:\/\/[^/]+\/api\/auth(\/.*)?$/i,
        handler: "NetworkOnly",
      },
      {
        urlPattern: ({ request }: { request: Request }) =>
          request.mode === "navigate",
        handler: "NetworkFirst",
        options: {
          cacheName: "pages",
          networkTimeoutSeconds: 4,
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|woff2?)$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "static-assets",
          expiration: {
            maxEntries: 128,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
    ],
  },
})(nextConfig);