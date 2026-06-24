import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

const APP_NAME = "NotesAI";
const APP_DESCRIPTION = "AI-powered local-first note assistant for OCR, summaries, and quiz generation.";
const THEME_STORAGE_KEY = "theme";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: "NotesAI",
    template: "%s | NotesAI",
  },
  description: APP_DESCRIPTION,
  keywords: ["NotesAI", "AI notes", "Markdown", "OCR", "DeepSeek"],
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "NotesAI",
    description: APP_DESCRIPTION,
    siteName: APP_NAME,
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title: "NotesAI",
    description: APP_DESCRIPTION,
  },
  formatDetection: {
    address: false,
    email: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
  ],
};

const themeInitScript = `
  (function() {
    try {
      var theme = localStorage.getItem('${THEME_STORAGE_KEY}') || 'dark';
      document.documentElement.setAttribute('data-theme', theme);
    } catch (error) {}
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
