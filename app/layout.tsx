import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "BRASIL + CONTROLE | DayZ Xbox", description: "Comunidade brasileira DayZ Xbox" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
