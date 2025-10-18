import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata = {
  title: "Cleyverse - Create without walls",
  description: "Complete creator economy platform for 10M+ creators globally",
  keywords: ["creator economy", "links", "products", "events", "monetization"],
  authors: [{ name: "Cleyverse" }],
  creator: "Cleyverse",
  publisher: "Cleyverse",
  metadataBase: new URL("https://cley.me"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cley.me",
    title: "Cleyverse - Create without walls",
    description: "Complete creator economy platform for 10M+ creators globally",
    siteName: "Cleyverse",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Cleyverse - Create without walls",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cleyverse - Create without walls",
    description: "Complete creator economy platform for 10M+ creators globally",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}

