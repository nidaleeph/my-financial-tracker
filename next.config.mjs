/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // pg needs to run on Node runtime; nothing fancy required here.
  },
};

export default nextConfig;
