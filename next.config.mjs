/** @type {import('next').NextConfig} */

/* GitHub Pages serves a static export under /heymoon-get-started. PAGES=1 builds that export (see
   .github/workflows/pages.yml); without it, the app runs as a normal Next server. */
const pages = process.env.PAGES === "1";
const basePath = pages ? "/heymoon-get-started" : "";

const nextConfig = pages
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {
      /* The dashboard lives at /brands/dashboard, as in the HeyMoon brands app. */
      async redirects() {
        return [{ source: "/dashboard", destination: "/brands/dashboard?demo=running", permanent: false }];
      },
    };

export default nextConfig;
