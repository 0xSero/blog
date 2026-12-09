// Small line drawings for the apps page. They share one stroke weight so the
// shelf reads as a set; the accent is carried by the parent's text color.

const drawings = {
  bible: (
    <>
      <path d="M5 4.5h6.2a2 2 0 0 1 2 2V21a2.4 2.4 0 0 0-2.4-1.6H5Z" />
      <path d="M19 4.5h-4.2a2 2 0 0 0-1.6.8" />
      <path d="M15 6.5a2 2 0 0 1 2-2h2v14.9h-2a2.4 2.4 0 0 0-2 1.6Z" />
      <path d="M8 9h3M8 12.5h3" />
    </>
  ),
  localai: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M7 9h7M7 12h4M7 15h6" />
      <circle cx="16.5" cy="9" r="1" />
    </>
  ),
  registry: (
    <>
      {[0, 1, 2].map((y) =>
        [0, 1, 2].map((x) => (
          <circle
            key={`${x}-${y}`}
            cx={6 + x * 6}
            cy={6 + y * 6}
            r={x === 1 && y === 1 ? 1.8 : 1.1}
          />
        ))
      )}
    </>
  ),
  studio: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="9" cy="7" r="1.7" />
      <circle cx="15" cy="12" r="1.7" />
      <circle cx="7.5" cy="17" r="1.7" />
    </>
  ),
  canvi: (
    <>
      <rect x="5" y="7" width="12" height="12" rx="1.5" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h9A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H17" />
      <path d="M8.5 11h5M8.5 14.5h3" />
    </>
  ),
  sitegeist: (
    <>
      <path d="M12 3.5l1.7 5.1 5.1 1.7-5.1 1.7L12 17.1l-1.7-5.1L5.2 10.3l5.1-1.7Z" />
      <path d="M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
    </>
  ),
  parchi: (
    <>
      <path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 4v-4H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5Z" />
      <circle cx="8" cy="11" r=".9" />
      <circle cx="12" cy="11" r=".9" />
      <circle cx="16" cy="11" r=".9" />
    </>
  ),
  litter: (
    <>
      <rect x="7" y="3.5" width="10" height="17" rx="2" />
      <path d="M10.5 6h3" />
      <circle cx="12" cy="17.2" r=".9" />
    </>
  ),
}

const AppMark = ({ mark, size = 28, className = '' }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {drawings[mark] || drawings.registry}
  </svg>
)

export default AppMark
