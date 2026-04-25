import type { Metadata } from "next";
import "./globals.css";

const siteTitle = "Interview No-Show Predictor";
const siteDescription =
  "Predict interview no-shows before they happen. Score candidate attendance risk, trigger backup scheduling, and protect recruiter time.";

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: `%s | ${siteTitle}`
  },
  description: siteDescription,
  keywords: [
    "interview no-show prediction",
    "recruiting analytics",
    "hr automation",
    "candidate risk scoring",
    "backup interview scheduling"
  ],
  applicationName: siteTitle,
  metadataBase: new URL("https://interview-no-show-predictor.example.com"),
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    url: "https://interview-no-show-predictor.example.com",
    siteName: siteTitle,
    images: [
      {
        url: "/og-no-show.svg",
        width: 1200,
        height: 630,
        alt: "Interview No-Show Predictor dashboard preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-no-show.svg"]
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
