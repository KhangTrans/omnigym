import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  typescript: {
    // Bỏ qua lỗi TypeScript check khi build nếu có
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      { source: "/admin/blog-reviews", destination: "/admin/reviews", permanent: true },

      { source: "/bai-tap", destination: "/exercises", permanent: true },
      { source: "/chi-nhanh", destination: "/branches", permanent: true },
      { source: "/chi-nhanh/:id", destination: "/branches/:id", permanent: true },
      { source: "/dang-ky-pt", destination: "/trainer-registration", permanent: true },
      { source: "/goi-tap", destination: "/packages", permanent: true },
      { source: "/goi-tap/:id", destination: "/packages/:id", permanent: true },
      { source: "/huan-luyen-vien", destination: "/trainers", permanent: true },
      { source: "/huan-luyen-vien/:id", destination: "/trainers/:id", permanent: true },
      { source: "/khao-sat-suc-khoe", destination: "/health-assessment", permanent: true },
      { source: "/kien-thuc", destination: "/knowledge", permanent: true },
      { source: "/kien-thuc/:slug", destination: "/knowledge/:slug", permanent: true },
      { source: "/lich-su-giao-dich", destination: "/transaction-history", permanent: true },
      { source: "/luyen-tap", destination: "/workout", permanent: true },
      { source: "/phong-gym", destination: "/gym-info", permanent: true },
      { source: "/theo-doi-co-the", destination: "/body-metrics", permanent: true },
      { source: "/tin-nhan", destination: "/messages", permanent: true },
      { source: "/tinh-chi-so", destination: "/fitness-calculator", permanent: true },
      { source: "/trang-chu", destination: "/", permanent: true },
      { source: "/tro-ly-ai", destination: "/ai-assistant", permanent: true },
    ];
  },
};

export default nextConfig;
