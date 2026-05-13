import "./globals.css";
import type { Metadata } from "next";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Sale-Leaseback Toolkit",
  description:
    "Deal analyzer, compliance checklist, and document generator for residential sale-leaseback transactions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="mx-auto max-w-7xl px-4 md:px-6 py-6 md:py-8">
          {children}
        </main>
        <footer className="mx-auto max-w-7xl px-4 md:px-6 pb-10 pt-2 text-xs text-ink-500">
          Educational tool. Not legal, financial, or tax advice. Confirm
          all terms with a licensed attorney in the deal jurisdiction.
        </footer>
      </body>
    </html>
  );
}
