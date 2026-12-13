import { useEffect } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import "../styles/globals.css";

// Keeps the mobile browser bar colour in step with the chosen theme
// (the <meta> tags in _document only follow the system setting).
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (!resolvedTheme) return;
    const color = resolvedTheme === "dark" ? "#020617" : "#ffffff";
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.removeAttribute("media");
      m.setAttribute("content", color);
    });
  }, [resolvedTheme]);
  return null;
}

function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeColorSync />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}

export default MyApp;
