/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // ✅ Esto permite que el build continúe aunque haya warnings
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
