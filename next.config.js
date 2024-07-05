/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow images from weather icon providers
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'openweathermap.org',
        pathname: '/img/wn/**',
      },
    ],
  },
  // Expose select env vars to the browser
  env: {
    NEXT_PUBLIC_APP_NAME: 'SkyCast Dashboard',
  },
};

module.exports = nextConfig;
