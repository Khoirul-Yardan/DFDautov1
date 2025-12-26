import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SQL to DFD Generator",
  description: "Convert SQL database schema to Data Flow Diagrams with academic DFD notation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-screen text-slate-100">
        {children}
      </body>
    </html>
  );
}