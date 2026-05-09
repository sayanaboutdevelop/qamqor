import type { Metadata } from "next";
import { Fira_Code, Inter, Work_Sans } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-work-sans",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

const firaCode = Fira_Code({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fira-code",
});

export const metadata: Metadata = {
  title: "Qamqor",
  description: "Приложение заботы для пожилых людей и опекунов",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;700&display=swap"
        />
      </head>
      <body
        className={`${workSans.variable} ${inter.variable} ${firaCode.variable} bg-surface font-[var(--font-inter)] text-on-surface`}
      >
        {children}
      </body>
    </html>
  );
}
