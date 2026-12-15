import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./globals.css";

const source = Source_Sans_3({ subsets: ["latin"], variable: "--font-source", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = { title: { default: "Teamboard · CompUp", template: "%s · Teamboard" } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={source.variable}>
      <body>{children}</body>
    </html>
  );
}
