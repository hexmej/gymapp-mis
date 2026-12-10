import "./globals.css";

export const metadata = {
  title: "Exercise Swap",
  description: "Find joint-friendly alternatives to your planned exercise.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
