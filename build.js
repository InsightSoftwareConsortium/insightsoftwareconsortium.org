// Builds the site into public/: copies static/, then wraps every src/pages/*.html in src/layout.html.
import fs from 'node:fs'
import path from 'node:path'
import { parseBibtex, renderBibliography } from './src/bibliography.js'

const description =
  'The Insight Software Consortium (ISC) is a non-profit, educational consortium dedicated to promoting and maintaining open-source, freely available software for medical image analysis. This includes promoting such software in teaching, research, and commercial applications, and maintaining webpages and user and developer communities.'

const read = (file) => fs.readFileSync(file, 'utf8')

// Replaces each {{name}} in the template with values[name].
const fill = (template, values) =>
  template.replace(/\{\{(\w+)\}\}/g, (placeholder, name) => values[name] ?? placeholder)

fs.rmSync('public', { recursive: true, force: true })
fs.cpSync('static', 'public', { recursive: true })

const layout = read('src/layout.html')
const bibliography = parseBibtex(read('static/citations-visualization/ITKBibliography.bib'))

for (const file of fs.readdirSync('src/pages', { recursive: true })) {
  if (!file.endsWith('.html')) continue

  // A page is a <title> line followed by the content of <main>.
  const [, title, body] = read(path.join('src/pages', file)).match(/^<title>(.*)<\/title>\r?\n(.*)$/s)
  const content = fill(body, { citations: renderBibliography(bibliography) })

  // software.html is served as /software/; index.html and 404.html keep their names.
  const output = /^(index|404)\.html$/.test(file) ? file : file.replace(/\.html$/, '/index.html')
  const destination = path.join('public', output)
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(
    destination,
    fill(layout, { title, description, content, year: new Date().getFullYear() })
  )
}
