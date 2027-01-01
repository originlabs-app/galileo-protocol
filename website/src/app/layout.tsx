import type { Metadata } from "next";
import { Navigation } from "@/components/layout/Navigation";
import { OrganizationJsonLd } from "@/components/seo/OrganizationJsonLd";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.galileoprotocol.io"),
  title: {
    default: "Galileo Protocol | The Open Standard for Luxury Authentication",
    template: "%s | Galileo Protocol",
  },
  description:
    "Galileo Protocol is the open standard for luxury product authentication and provenance, leveraging blockchain technology to protect brands and consumers.",
  keywords: [
    "luxury authentication",
    "blockchain",
    "open standard",
    "provenance",
    "digital product passport",
    "luxury brands",
    "anti-counterfeiting",
    "NFT",
    "supply chain transparency",
    "product verification",
  ],
  authors: [{ name: "Galileo Protocol" }],
  creator: "Galileo Protocol",
  openGraph: {
    title: "Galileo Protocol | The Open Standard for Luxury Authentication",
    description:
      "Galileo Protocol is the open standard for luxury product authentication and provenance, leveraging blockchain technology to protect brands and consumers.",
    url: "https://www.galileoprotocol.io",
    siteName: "Galileo Protocol",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Galileo Protocol | The Open Standard for Luxury Authentication",
    description:
      "Galileo Protocol is the open standard for luxury product authentication and provenance, leveraging blockchain technology to protect brands and consumers.",
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <OrganizationJsonLd />
        <Navigation />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
