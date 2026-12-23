import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CollectionOS — Deskcall & Field Collector Platform",
  description:
    "Unified Deskcall Workspace (/deskcall) dan Field Collector Mobile App (/field) untuk operasional collection harian.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3730a3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen bg-slate-100 text-slate-800">
        {children}
      </body>
    </html>
  );
}
