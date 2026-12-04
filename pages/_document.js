import Document, { Html, Head, Main, NextScript } from 'next/document'

// Runs before first paint. Anyone arriving on an inner page is already in; on the
// home page, the entry screen shows once per browser session (or again with ?intro).
// Kept free of backslashes: the build mangles escapes inside this string.
const entryScript = `(function(){var d=document.documentElement,k='sybil_entered',home=location.pathname==='/',inside=!home;try{var s=sessionStorage;if(home&&location.search.indexOf('intro')>-1)s.removeItem(k);else if(!home)s.setItem(k,'1');inside=!!s.getItem(k)}catch(e){}if(inside||!home)d.classList.add('entered')})()`
// Without scripts there is no way through the entry screen, so it is not shown.
const noScriptStyle =
  '<style>.splash{display:none!important}.stagger>*{animation-play-state:running!important}</style>'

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
          <script dangerouslySetInnerHTML={{ __html: entryScript }} />
          <noscript dangerouslySetInnerHTML={{ __html: noScriptStyle }} />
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
