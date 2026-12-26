import "./globals.css";
import Header from "./components/Header";
export const metadata = { title: "Mendloop", description: "Practice reading and debugging code" };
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
