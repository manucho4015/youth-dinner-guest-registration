import type { Metadata } from "next";
import { Nunito, Mountains_of_Christmas } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const christmas = Mountains_of_Christmas({
  variable: "--font-christmas",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Youth Dinner · Secret Santa",
  description: "Join the guest list and find out who you're gifting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} ${christmas.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}