import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitHub Profile Mirror | Vinit",
  description: "A live mirror of a public GitHub profile with a private, browser-local habit tracker.",
  applicationName: "GitHub Profile Mirror",
  openGraph: {
    title: "GitHub Profile Mirror",
    description: "Public GitHub activity and a private local-first habit log.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070b14",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
