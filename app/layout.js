import "./globals.css";

export const metadata = {
  title: "Knowmotion Studio",
  description: "An educator-first studio for creating clear lesson explainers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
