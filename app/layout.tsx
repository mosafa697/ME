import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const heading = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const body = IBM_Plex_Sans({
  variable: "--font-ibm-plex",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mostafa Magdy Ahmed | Senior Full Stack Engineer",
  description:
    "Mostafa Magdy Ahmed is a Senior Full Stack Engineer at VOIS in Cairo, Egypt. He builds scalable, modular backends and the interfaces on top of them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${heading.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-page font-sans text-ink">{children}</body>
    </html>
  );
}
