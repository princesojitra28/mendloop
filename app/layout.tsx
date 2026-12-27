import "./globals.css";
import Header from "./components/Header";
export const metadata = {
  title: "Mendloop — Read code. Find bugs. Prove fixes.",
  description: "Practice reading unfamiliar code, finding bugs, and proving fixes with tests.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preload" href="https://cdn.jsdelivr.net/npm/monaco-editor@0.55.1/min/vs/loader.js"
          as="script" fetchPriority="high" />
      </head>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
