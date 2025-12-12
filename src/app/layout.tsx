import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f0f9ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://trueweather24.vercel.app"),
  title: {
    default: "ClimaSense - Weather Intelligence",
    template: "%s | ClimaSense",
  },
  description: "Real-time weather dashboard with AQI, UV index, historical weather, climate comparison and more. Get accurate weather data for any location worldwide.",
  keywords: ["weather", "forecast", "air quality", "AQI", "UV index", "climate", "temperature", "humidity", "historical weather", "weather app", "ClimaSense"],
  authors: [{ name: "ClimaSense" }],
  creator: "ClimaSense",
  publisher: "ClimaSense",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "ClimaSense - Weather Intelligence",
    description: "Real-time weather dashboard with AQI, UV index, forecasts, and historical climate data",
    url: "https://trueweather24.vercel.app",
    siteName: "ClimaSense",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClimaSense - Weather Intelligence",
    description: "Real-time weather dashboard with comprehensive weather metrics",
    creator: "@ClimaSense",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  category: "weather",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
