import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finora",
  description: "Kelola Uang dengan Mudah",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}