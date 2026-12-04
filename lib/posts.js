// Server-side helpers for lists of posts.

const LIST_FIELDS = [
  'slug',
  'title',
  'date',
  'summary',
  'dek',
  'category',
  'tags',
  'cover',
  'coverThumb',
  'coverWidth',
  'coverHeight',
  'readingMinutes',
]

/** Keep only what cards and rows render, so page payloads stay small. */
export function forList(post) {
  const out = {}
  for (const key of LIST_FIELDS) {
    if (post[key] !== undefined && post[key] !== null) out[key] = post[key]
  }
  return out
}

export const forLists = (posts) => posts.map(forList)
