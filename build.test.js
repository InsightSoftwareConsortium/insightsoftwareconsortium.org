import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { latexToText, parseBibtex, renderBibliography } from './src/bibliography.js'
import './build.js'

test('every internal link and image in the built site exists', () => {
  for (const file of fs.readdirSync('public', { recursive: true })) {
    if (!file.endsWith('.html')) continue
    const html = fs.readFileSync(path.join('public', file), 'utf8')
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
      const target = path.join('public', url.endsWith('/') ? `${url}index.html` : url)
      assert.ok(fs.existsSync(target), `${file} links to missing ${url}`)
    }
  }
})

test('BibTeX entries are parsed and rendered as escaped text', () => {
  const [entry] = parseBibtex(String.raw`@article{key,
author = {Zuki{\'{c}}, D{\v{z}}enan and {Doe}, "J"},
title = {{A $\mu$CT study, x = \{1\} <b>}},
type = {Journal Article},
year = 2015
}`)
  assert.equal(entry.entryType, 'article')
  assert.equal(entry.year, '2015')
  assert.equal(latexToText(entry.title), 'A μCT study, x = {1} <b>')
  const html = renderBibliography([entry])
  assert.match(html, /Dženan Zukić, &quot;J&quot; Doe \(2015\)/)
  assert.match(html, /&lt;b&gt;/)
})

test('indented entries, comments, and @ or accents inside values are read', () => {
  const entries = parseBibtex(String.raw`@article{a,
title = {Contact
  @home{x}},
year = 2014
}
% a comment, me@example.org
  @article{b, title = "G{\"o}del"} @article{c, year = 2015}`)
  assert.deepEqual(entries.map((entry) => entry.key), ['a', 'b', 'c'])
  assert.equal(latexToText(entries[0].title), 'Contact @homex')
  assert.equal(latexToText(entries[1].title), 'Gödel')
})

test('markup in any field is escaped', () => {
  const fields = ['author', 'title', 'journal', 'volume', 'number', 'pages', 'address', 'year', 'url']
  const source = fields.map((name) => `${name} = {http://<img src="x">}`).join(',\n')
  assert.doesNotMatch(renderBibliography(parseBibtex(`@article{key,\n${source}\n}`)), /<img/)
})

test('citations link to a web URL, else to the DOI, else to nothing', () => {
  const link = (fields) =>
    renderBibliography(parseBibtex(`@article{key,\n${fields}\n}`)).match(/<a href="([^"]*)"/)?.[1]
  assert.equal(link('url = {http://a.org/x{\\_}y http://b.org}, doi = {10.1/z}'), 'http://a.org/x_y')
  assert.equal(link('url = {%3CGo to}, doi = {10.1/z}'), 'https://doi.org/10.1/z')
  assert.equal(link('url = {javascript:alert(1)}'), undefined)
})

test('a broken BibTeX entry fails the build instead of being dropped', () => {
  assert.throws(() => parseBibtex('@article{key,\ntitle = {Unclosed,\n'), /Unclosed brace/)
  assert.throws(() => parseBibtex('@article{key,\ntitle = {A}\nyear 2015\n}'), /Cannot read/)
  assert.throws(() => parseBibtex('@article{\nyear = 2015\n}'), /Cannot read/)
})
