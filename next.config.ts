import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Bỏ qua lỗi TypeScript check khi build nếu có
    ignoreBuildErrors: true,
  },
};

export default nextConfig;

