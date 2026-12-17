import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegisterWorker } from "./components/RegisterWorker";
import { AppNav } from "./components/AppNav";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Enclave", statusBarStyle: "black-translucent" },
  title: "Enclave | U.S. National Debt",
  description:
    "Evidence-calibrated U.S. national debt tracking and fiscal scenario exploration."
};

export const viewport: Viewport = { themeColor: "#070b12", width: "device-width", initialScale: 1 };

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <RegisterWorker />
        <AppNav />
        {children}
      </body>
    </html>
  );
}
