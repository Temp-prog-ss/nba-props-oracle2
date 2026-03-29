export const metadata = {
  title: "NBA Props Oracle",
  description: "Live NBA player prop odds from UK bookmakers with AI-powered parlay recommendations",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: "#111115" }}>
        {children}
      </body>
    </html>
  );
}
