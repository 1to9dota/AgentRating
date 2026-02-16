import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LocaleProvider } from "@/components/LocaleProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "AgentRating — Find the Best MCP Plugins",
    template: "%s | AgentRating",
  },
  description:
    "Data-driven ratings for MCP plugins. Compare and find the best Model Context Protocol servers for Claude.",
  openGraph: {
    title: "AgentRating — Find the Best MCP Plugins",
    description: "Data-driven ratings for MCP plugins. Compare and find the best Model Context Protocol servers for Claude.",
    url: "https://agentrating.com",
    siteName: "AgentRating",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AgentRating — Find the Best MCP Plugins",
    description: "Data-driven ratings for MCP plugins.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LocaleProvider>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
