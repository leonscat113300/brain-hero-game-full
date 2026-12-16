import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "مغز قهرمان | Brain Hero",
  description:
    "بازی معما و طنز دوبعدی — با لمس، کشیدن، تکان دادن گوشی و فکر کردن خارج از کادر معماها را حل کن. A 2D cartoon puzzle game solved with taps, drags, shakes and out-of-the-box thinking.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Brain Hero",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#6C4AB6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={process.env.NEXT_PUBLIC_DEFAULT_LANG === "en" ? "en" : "fa"}
      suppressHydrationWarning
    >
      <head>
        {/* Fonts are SELF-HOSTED in /public/fonts and declared in globals.css:
            the APK WebView is fully offline, so a Google Fonts <link> never
            loaded there and text fell back to system fonts. */}
      </head>
      <body className="antialiased bg-background text-foreground" style={{ touchAction: "manipulation" }}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
