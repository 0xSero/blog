import Document, { Html, Head, Main, NextScript } from 'next/document'

class MyDocument extends Document {
  render() {
    return (
      <Html lang="en" className="dark">
        <Head>
          <link rel="apple-touch-icon" sizes="76x76" href="/static/favicons/apple-touch-icon.png" />
          <link rel="icon" type="image/svg+xml" href="/static/favicons/favicon.svg" />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/static/favicons/favicon-32x32.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/static/favicons/favicon-16x16.png"
          />
          <link rel="manifest" href="/static/favicons/site.webmanifest" />
          <link rel="mask-icon" href="/static/favicons/safari-pinned-tab.svg" color="#eb4034" />
          <meta name="msapplication-TileColor" content="#0f0e0c" />
          <meta name="theme-color" content="#0f0e0c" />
          <link
            rel="alternate"
            type="application/rss+xml"
            title="Sybil Solutions: Writing"
            href="/feed.xml"
          />
        </Head>
        <body className="bg-bg text-ink antialiased">
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
