// Saves a large copy of the author's X avatar for the About page and bylines.
//   node scripts/x-import/avatar.mjs <profile image url>
import sharp from 'sharp'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'
import { download } from './media.mjs'

const url = process.argv[2]
if (!url) throw new Error('Pass the profile image URL')
const large = url.replace(/_(normal|bigger|mini|200x200)(\.[a-z]+)$/i, '_400x400$2')
const buf = await download(large).catch(() => download(url))
const out = join(ROOT, 'public', 'static', 'images', 'x', 'avatars', '0xsero-lg.webp')
const info = await sharp(buf).resize(400, 400, { fit: 'cover' }).webp({ quality: 88 }).toFile(out)
console.log(out, info.width, info.height)
