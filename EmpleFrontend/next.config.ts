import type { NextConfig } from "next";
import path from "path";
import visualizerRedirects from "./visualizer-redirects.json";

const nextConfig: NextConfig = {
  // The production Docker image (EC2 behind Nginx) runs the standalone server.
  output: "standalone",
  outputFileTracingRoot: path.resolve(__dirname),

  async redirects() {
    return [
      // Addresses of the previous Visualizer (still linked from quiz reports and bookmarks).
      ...Object.entries(visualizerRedirects).map(([from, to]) => ({
        source: `/user/visualizer/${from}`,
        destination: `/user/visualizer/${to}`,
        permanent: false,
      })),
      // Removed Resources features. Temporary, so they can be restored from Git history.
      ...['/resources', '/user/resources'].flatMap((base) =>
        ['project-ideas', 'career-paths', 'bk-sde-sheet'].map((page) => ({
          source: `${base}/${page}/:path*`,
          destination: base,
          permanent: false,
        }))
      ),
      {
        source: '/user/tutorials',
        destination: '/tutorials',
        permanent: true,
      },
      {
        source: '/user/tutorials/:slug',
        destination: '/tutorials/:slug',
        permanent: true,
      },
      {
        source: '/resources/tutorials',
        destination: '/tutorials',
        permanent: true,
      },
      {
        source: '/resources/tutorials/:slug',
        destination: '/tutorials/:slug',
        permanent: true,
      },
      {
        source: '/admin/dashboard',
        destination: '/dashboard',
        permanent: false,
      },
      {
        source: '/admin',
        destination: '/dashboard',
        permanent: false,
      }
    ];
  },

  poweredByHeader: false,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      }
    ],
    localPatterns: [
      {
        pathname: '/logo-final.png',
        // search intentionally omitted — allows any query string (?t=...)
      },
      {
        pathname: '/logo-isolated.png',
      },
    ],
  },

  turbopack: {
    root: path.resolve(__dirname),
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;