import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // These used to be separate pages; keep old links working.
  async redirects() {
    return [
      { source: "/projects", destination: "/#work", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ];
  },
};

export default withNextIntl(nextConfig);
