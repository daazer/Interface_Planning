/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Don’t fail the production build on ESLint errors.
  eslint: { ignoreDuringBuilds: true },
};

module.exports = nextConfig;
