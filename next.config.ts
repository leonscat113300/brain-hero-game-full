import type { NextConfig } from "next";

// APK_EXPORT=1 switches to a fully static export (output:"export") with a
// separate distDir so the normal standalone/dev build is never disturbed.
// The exported bundle is what apk-android/build.sh packages into the APKs.
const apkExport = process.env.APK_EXPORT === "1";

const nextConfig: NextConfig = apkExport
  ? {
      output: "export",
      distDir: ".next-export",
      typescript: {
        ignoreBuildErrors: true,
      },
      reactStrictMode: false,
      turbopack: {},
      images: { unoptimized: true },
    }
  : {
      output: "standalone",
      typescript: {
        ignoreBuildErrors: true,
      },
      reactStrictMode: false,
      turbopack: {},
      webpack: (config) => {
        // keep dev-server RSS small in this 4GB sandbox
        config.cache = false;
        return config;
      },
    };

export default nextConfig;
