// Inline icons. All inherit `currentColor` and are hidden from assistive tech;
// give the surrounding link or button its own accessible name.
const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  focusable: false,
})
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

/** The Sybil mark: concentric rings around a point. */
export const Sigil = ({ size = 22, className }) => (
  <svg {...base(size)} viewBox="0 0 64 64" className={className} fill="none">
    <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
    <circle cx="32" cy="32" r="20.5" stroke="currentColor" strokeWidth="1.6" opacity="0.75" />
    <circle cx="32" cy="32" r="12" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="32" cy="32" r="4.5" fill="currentColor" />
  </svg>
)

export const ArrowRight = ({ size = 16, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const ArrowUpRight = ({ size = 14, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

export const ArrowLeft = ({ size = 16, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)

export const Play = ({ size = 20, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11.2-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14Z" />
  </svg>
)

export const Menu = ({ size = 22, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const Close = ({ size = 22, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const Sun = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)

export const Moon = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
  </svg>
)

export const Search = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
)

export const Check = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} strokeWidth={2} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export const Alert = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.4v.1" />
  </svg>
)

export const Copy = ({ size = 16, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
  </svg>
)

export const LinkIcon = ({ size = 16, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
)

export const Rss = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14" />
    <circle cx="6" cy="18" r="1.2" fill="currentColor" />
  </svg>
)

export const Mail = ({ size = 18, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

export const Star = ({ size = 14, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="m12 3.2 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8L12 3.2Z" />
  </svg>
)

/* ---- brand marks (paths from simpleicons.org) ---- */
export const XLogo = ({ size = 18, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

export const YouTubeLogo = ({ size = 18, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
)

export const GitHubLogo = ({ size = 18, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
)

export const LinkedInLogo = ({ size = 18, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
)

/* ---- post engagement glyphs ---- */
export const Reply = ({ size = 15, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-3.9A8 8 0 1 1 20 12Z" />
  </svg>
)

export const Repost = ({ size = 15, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M7 7h9a3 3 0 0 1 3 3v6M17 17H8a3 3 0 0 1-3-3V8" />
    <path d="m2.5 10.5 2.5-2.5 2.5 2.5M21.5 13.5 19 16l-2.5-2.5" />
  </svg>
)

export const Heart = ({ size = 15, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M12 20s-7-4.3-7-9.6A4 4 0 0 1 12 7.9a4 4 0 0 1 7 2.5c0 5.3-7 9.6-7 9.6Z" />
  </svg>
)

export const Views = ({ size = 15, className }) => (
  <svg {...base(size)} {...stroke} className={className}>
    <path d="M5 20V10M12 20V4M19 20v-7" />
  </svg>
)

export const Verified = ({ size = 16, className }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z" />
  </svg>
)
