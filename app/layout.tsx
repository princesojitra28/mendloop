import "./globals.css";
import Header from "./components/Header";
export const metadata = {
  title: "Mendloop — Read code. Find bugs. Prove fixes.",
  description: "Practice reading unfamiliar code, finding bugs, and proving fixes with tests.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
