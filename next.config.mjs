/** @type {import('next').NextConfig} */
const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const nextConfig = {
  experimental: {
    agentFeedback: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: "/media/theme/:path*",
        destination: `${backendUrl}/theme/:path*`,
      },
      {
        source: "/media/uploads/:path*",
        destination: `${backendUrl}/uploads/:path*`,
      },
      {
        source: "/staff-auth/:path*",
        destination: `${backendUrl}/staff-auth/:path*`,
      },
      {
        source: "/property-owner/:path*",
        destination: `${backendUrl}/property-owner/:path*`,
      },
    ];
  },
};

export default nextConfig;
