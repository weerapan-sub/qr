import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QR Studio - Premium Custom QR Code Generator",
  description: "Create stunning custom QR codes for free. Supports WiFi, vCard contacts, URLs, custom logo branding, gradients, text frames, and high-res SVG & PNG exports.",
  keywords: "qr code, qr generator, custom qr code, vector qr, nextjs qr, free qr code generator, wifi qr code, vcard qr code",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
