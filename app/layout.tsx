import type { Metadata } from "next";
import { Suspense } from "react";
import { Figtree, Sora } from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Panel Admin · AGETIC CSIRT",
  description: "Gestión de alertas y publicaciones del portal CSIRT.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={cn("font-sans", figtree.variable, sora.variable)}>
      <body>
        <Suspense>
          <TooltipProvider>
            <AppProviders>{children}</AppProviders>
          </TooltipProvider>
        </Suspense>
      </body>
    </html>
  );
}
