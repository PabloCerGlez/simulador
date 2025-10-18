/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ ignora warnings al hacer build
  },
  typescript: {
    ignoreBuildErrors: true, // ✅ ignora errores de tipo TS si los hubiera
  },
};

module.exports = nextConfig;
