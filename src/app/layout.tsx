import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Josvita Theresa Concessao | A World of Ideas — 3D Portfolio",
  description:
    "Immersive 3D portfolio of Josvita Theresa Concessao — Computer Science Engineering student and aspiring software engineer. Nature meets Technology.",
  keywords: [
    "Josvita Theresa Concessao",
    "Software Engineer Portfolio",
    "3D Portfolio",
    "Three.js",
    "Next.js",
    "Sahyadri College of Engineering and Management",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#132118] text-[#F6F1E7] selection:bg-[#6BA37C]/35 selection:text-[#FAF6EE]">
        {children}
      </body>
    </html>
  );
}
