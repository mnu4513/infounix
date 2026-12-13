import Document, { Html, Head, Main, NextScript } from "next/document";

// Theme (light/dark) is handled by next-themes in _app.js, which injects its
// own script before paint to avoid a flash of the wrong theme.
export default class MyDocument extends Document {
  render() {
    return (
      <Html lang="en" suppressHydrationWarning>
        <Head>
          <link rel="icon" href="/images/icon.png" />
          <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
          <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#020617" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
