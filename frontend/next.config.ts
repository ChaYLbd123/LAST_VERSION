// frontend/next.config.ts
/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
  
  // Configuration du proxy pour rediriger les appels API vers Django
  async rewrites() {
    return [
      {
        source: '/chef-escale/:path*',
        destination: 'http://127.0.0.1:8000/chef-escale/:path*',
      },
      {
        source: '/api/chef-escale/:path*',
        destination: 'http://127.0.0.1:8000/api/chef-escale/:path*',
      },
    ];
  },
};

module.exports = nextConfig;