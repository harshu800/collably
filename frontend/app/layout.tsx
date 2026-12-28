
import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AppProviders } from "@/lib/providers";

export const metadata: Metadata = {
  title: "Collably",
  description:
    "Small steps. Big collabs. India-first marketplace pairing UGC creators and influencers with D2C brands.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_test_placeholder"}
      appearance={{
        variables: {
          colorPrimary: "#344B35",
          colorBackground: "#F7F7F0",
          colorText: "#252B25",
        },
      }}
    >
      <html lang="en">
        <body className="min-h-screen bg-[#F7F7F0] text-[#252B25] antialiased">
          <AppProviders>{children}</AppProviders>
        </body>
      </html>
    </ClerkProvider>
  );
}
