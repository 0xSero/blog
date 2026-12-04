import { createContext, useContext } from 'react'

// Data for the embeds a post uses (X posts, link previews, video previews).
// It is loaded at build time in lib/mdx.js, so nothing is fetched in the browser.
const EmbedContext = createContext({ posts: {}, links: {} })

export const EmbedProvider = ({ value, children }) => (
  <EmbedContext.Provider value={value || { posts: {}, links: {} }}>
    {children}
  </EmbedContext.Provider>
)

export const useEmbeds = () => useContext(EmbedContext)
