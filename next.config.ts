import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@afterimage/contracts", "@afterimage/sdk"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
