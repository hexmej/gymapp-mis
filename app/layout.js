import { Inter, Oswald } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "../lib/theme";

const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-heading" });

export const metadata = {
  title: "4everLift",
  description: "Train around it, not through it. Find joint-friendlier exercise swaps.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#981E32",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={`${inter.variable} ${oswald.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <footer className="site-footer">Made for MIS325</footer>
      </body>
    </html>
  );
}
