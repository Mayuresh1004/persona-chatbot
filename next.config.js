/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning during builds, but don't fail the build
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning during builds, but don't fail the build
    ignoreBuildErrors: true,
  },
}

module.exports = nextConfig 