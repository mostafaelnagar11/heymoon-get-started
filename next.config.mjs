/** @type {import('next').NextConfig} */
const nextConfig = {
  /* The dashboard lives at /brands/dashboard, as in the HeyMoon brands app. */
  async redirects() {
    return [{ source: "/dashboard", destination: "/brands/dashboard?demo=running", permanent: false }];
  },
};

export default nextConfig;
