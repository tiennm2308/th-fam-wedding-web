import type { NextConfig } from "next";
import { DEFAULT_MEDIA_BASE_URL } from "./lib/media-url.mjs";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",
    NEXT_PUBLIC_SITE_BASE_PATH: process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? "/",
    NEXT_PUBLIC_MEDIA_BASE_URL:
      process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? DEFAULT_MEDIA_BASE_URL,
  },
};

export default nextConfig;
