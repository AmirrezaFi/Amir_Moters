import jsonServer from 'json-server'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const FOLDERS = ['cars', 'brands', 'hero', 'banners', 'site', 'misc']
const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
server.use(jsonServer.defaults()) // logger, CORS, JSON body parser (10mb)
server.use(jsonServer.bodyParser) // reads JSON request bodies (limit 10mb)
// Saves an uploaded image as a real file in public/images/<folder>/ and returns its path
server.post('/upload', (req, res) => {
  const { dataUrl, folder = 'misc', base: b } = req.body || {}
  const base = /^\/([\w-]+\/)*$/.test(b || '') ? b : '/'
  const m = /^data:image\/(webp|jpeg|png);base64,(.+)$/s.exec(dataUrl || '')
  if (!m || !FOLDERS.includes(folder)) return res.status(400).json({ error: 'invalid upload' })
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1]
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const dir = path.join(__dirname, '..', 'public', 'images', folder)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, name), Buffer.from(m[2], 'base64'))
  res.json({ url: `${base}images/${folder}/${name}` })
})
server.use(router)
server.listen(3001, () => console.log('FARSI MOTORS API running on http://localhost:3001'))