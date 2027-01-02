import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getServerSession } from "next-auth";
import SessionProvider from "@/app/_components/session-provider";
import NavMenu from "@/app/_components/nav-menu";
import { caprasimo, nunito } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Nodrac's", template: "%s | Nodrac's" },
  description: "Cardon family recipe blog",
  icons: {
    icon: "/favicon/favicon.ico",
    apple: "/favicon/apple-touch-icon-v2.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFD94A",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();

  return (
    <html lang="en" className={`${nunito.variable} ${caprasimo.variable}`}>
      <body className="flex min-h-screen flex-col bg-paper font-sans text-ink print:bg-white">
        <SessionProvider session={session}>
          <a
            href="#main"
            className="button absolute left-4 top-2 z-50 -translate-y-20 focus:translate-y-0"
          >
            Skip to content
          </a>
          <NavMenu />
          <main id="main" className="flex-1">
            {children}
          </main>
          <footer className="mt-16 print:hidden">
            <div className="gingham h-4" aria-hidden="true" />
            <p className="bg-leaf px-5 py-6 text-center text-white">
              Nodrac&apos;s, the Cardon family cookbook
            </p>
          </footer>
        </SessionProvider>
      </body>
    </html>
  );
}
