import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "GrowthPilot AI — Business Intelligence Powered by AI",
    template: "%s | GrowthPilot AI",
  },
  description:
    "Upload your business data and get instant AI-powered insights: an executive summary, a Business Score, and a 3-step AI Growth Roadmap.",
  openGraph: {
    title: "GrowthPilot AI — Business Intelligence Powered by AI",
    description:
      "Upload your business data and get instant AI-powered insights and a Growth Roadmap.",
    type: "website",
    siteName: "GrowthPilot AI",
    images: ["/images/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "GrowthPilot AI",
    description: "Business Intelligence Powered by AI.",
    images: ["/images/og-image.png"],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
