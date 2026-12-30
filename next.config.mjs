/** @type {import('next').NextConfig} */
const backendUrl = (process.env.BACKEND_API_URL || "http://localhost:4000").replace(/\/+$/, "");

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
   async rewrites() {
    return [
      {
        source: "/api/store/:path*",
        destination: `${backendUrl}/api/store/:path*`,
      },
    ];
  },
}

export default nextConfig
