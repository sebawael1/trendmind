import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Exclude backend uploads and large media from file-tracing / watching
  outputFileTracingExcludes: {
    "*": [
      "./backend/**/*",
      "./public/**/*.mp4",
      "./public/**/*.wav",
      "./public/**/*.mp3",
    ],
  },
  webpack: (config, { isServer }) => {
    // Prevent webpack from trying to parse binary/media files
    config.module.rules.push({
      test: /\.(wav|mp4|mp3|mkv|mov|webm)$/,
      type: "asset/resource",
      generator: { emit: false },
    });
    return config;
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
