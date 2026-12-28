import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AiChatWidget from "../components/AiChatWidget";

export const metadata = {
  title: "EcoCollect | Smart Waste Collection & Recycling",
  description: "Request waste pickup, track collection, and promote recycling effortlessly.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-gray-50 text-gray-900 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <AiChatWidget />
      </body>
    </html>
  );
}