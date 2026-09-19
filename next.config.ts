import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  typescript: {
    // Bỏ qua lỗi TypeScript check khi build nếu có
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
