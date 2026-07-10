import { Space_Grotesk, Inter } from "next/font/google";
import { CartProvider } from "@/lib/CartContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

export const metadata = {
  title: "Shop",
  description: "Recommendation-based storefront",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} font-body`}
      >
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}