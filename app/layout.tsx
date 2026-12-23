import type { Metadata } from "next";
import { Poppins, Yatra_One } from "next/font/google";
import { ThemeScript } from "@/components/theme";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const yatra = Yatra_One({
  variable: "--font-yatra",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  title: {
    default: "Chitra Studio",
    template: "%s · Chitra Studio",
  },
  description: "A free, open-source studio for AI video, image and voice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${yatra.variable} h-full antialiased`}
      // The theme script sets the class before React sees it.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex h-full flex-col">{children}</body>
    </html>
  );
}
