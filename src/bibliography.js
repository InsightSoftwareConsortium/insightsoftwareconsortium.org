// Turns a BibTeX file into the chart and table on the citations page.

// Entry types and their labels, in the order they are stacked in the chart and sorted in the table.
const typeLabels = {
  unpublished: 'Unpublished',
  book: 'Book',
  proceedings: 'Conf. Full Proceeding',
  inbook: 'Book chapter',
  phdthesis: 'PhD Thesis',
  article: 'Journal',
  conference: 'Conference',
  incollection: 'In Collection',
  inproceedings: 'In Conf. Proceedings',
  mastersthesis: 'Thesis',
  techreport: 'Technical report',
  manual: 'Manual',
  misc: 'Misc',
}
const types = Object.keys(typeLabels)

/** Returns one object per entry: its fields, plus `entryType`, `key` and the original `source`. */
export function parseBibtex(bibtex) {
  const entries = []
  // As in BibTeX, text between entries is a comment.
  const entryStart = /@(\w+)\s*\{/g
  let start
  while ((start = entryStart.exec(bibtex))) {
    const type = start[1].toLowerCase()
    const entry = { entryType: types.includes(type) ? type : 'misc' }
    const end = readFields(bibtex, entryStart.lastIndex, entry)
    entry.source = bibtex.slice(start.index, end)
    entries.push(entry)
    entryStart.lastIndex = end
  }
  return entries
}

// Adds the key and fields that start at `position` to the entry; returns where the entry ends.
function readFields(bibtex, position, entry) {
  const read = (pattern) => {
    pattern.lastIndex = position
    const match = pattern.exec(bibtex)
    if (match) position = pattern.lastIndex
    return match
  }

  entry.key = read(/\s*([^\s,{}]*)\s*(?=,)/y)?.[1]
  let field
  while ((field = read(/[\s,]*([\w-]+)\s*=\s*/y))) {
    const end = endOfValue(bibtex, position)
    entry[field[1].toLowerCase()] = bibtex.slice(position, end)
    position = end
  }
  if (entry.key === undefined || !read(/[\s,]*\}/y)) {
    throw new Error(`Cannot read BibTeX entry ${entry.key} near: ${bibtex.slice(position, position + 80)}`)
  }
  return position
}

// A value is {in braces}, "in quotes", or a bare word such as 2015.
function endOfValue(source, start) {
  const open = source[start]
  if (open !== '{' && open !== '"') {
    const bareWord = /\w*/y
    bareWord.lastIndex = start
    return start + bareWord.exec(source)[0].length
  }
  let depth = 0
  for (let i = start + 1; i < source.length; i++) {
    if (source[i] === '\\') i++
    else if (depth === 0 && source[i] === (open === '{' ? '}' : '"')) return i + 1
    else if (source[i] === '{') depth++
    else if (source[i] === '}') depth--
  }
  throw new Error(`Unclosed brace or quote in BibTeX near: ${source.slice(start, start + 80)}`)
}

const accents = {
  "'": '\u0301', '`': '\u0300', '^': '\u0302', '"': '\u0308', '~': '\u0303', '.': '\u0307',
  c: '\u0327', v: '\u030c',
}
const symbols = {
  aa: 'å', AA: 'Å', o: 'ø', O: 'Ø', l: 'ł', L: 'Ł', ss: 'ß', ae: 'æ', AE: 'Æ', i: 'i',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', mu: 'μ', sigma: 'σ',
  textless: '<', textgreater: '>',
}

/** Converts LaTeX markup such as {\'{e}} to plain text. */
export function latexToText(latex = '') {
  return latex
    .replace(/^"|"$/g, '')
    .replace(/\\([a-zA-Z]+)/g, (command, name) => symbols[name] ?? command)
    .replace(/\\(?:(['`^"~.])\s*\{?|([cv])\{)(\p{L})\}?/gu, (_, mark, letterMark, letter) =>
      (letter + accents[mark ?? letterMark]).normalize('NFC')
    )
    .replace(/(?<!\\)[{}$]/g, '')
    .replace(/\\([&%#_${}])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const html = (latex) => escapeHtml(latexToText(latex).replace(/--/g, '–'))

const joinPresent = (parts, separator) => parts.filter(Boolean).join(separator)

// "Last, First and Last, First" -> "First Last, First Last"
const names = (latex) =>
  html(latex)
    .split(' and ')
    .map((name) => name.split(', ').reverse().join(' '))
    .join(', ')

const year = (entry) => latexToText(entry.year) || 'To Appear'

// Some exported entries list several URLs, and many hold "%3CGo to" instead of one; use the DOI then.
function findUrl(entry) {
  const url = latexToText(entry.url).split(' ')[0]
  if (/^https?:/.test(url)) return url
  const doi = latexToText(entry.doi)
  return doi.startsWith('10.') && `https://doi.org/${doi}`
}

function renderCitation(entry) {
  const isBook = ['book', 'inbook', 'proceedings'].includes(entry.entryType)
  const title = html(entry.title)
  const volume = html(entry.volume) + (entry.number ? `(${html(entry.number)})` : '')
  const container = html(entry.journal || entry.booktitle || entry.school || entry.institution)

  const details = joinPresent(
    [
      container && container !== title && `${entry.journal ? '' : 'In '}<em>${container}</em>`,
      entry.editor && entry.author && `edited by ${names(entry.editor)}`,
      isBook && html(entry.publisher),
      isBook && html(entry.series),
      volume && `vol. ${volume}`,
      entry.pages && `pp. ${html(entry.pages)}`,
      html(entry.address),
      isBook && (entry.isbn || entry.issn) && `ISBN: ${html(entry.isbn || entry.issn)}`,
    ],
    ', '
  )
  const url = findUrl(entry)
  return joinPresent(
    [
      `${names(entry.author || entry.editor)} (${escapeHtml(year(entry))}).`,
      isBook ? `<em>${title}</em>.` : `${title}.`,
      details && `${details}.`,
      url &&
        `(<a href="${escapeHtml(url)}" target="_blank">${url.includes('.pdf') ? 'pdf' : 'link'}</a>)`,
    ],
    ' '
  )
}

function renderChart(entries) {
  const years = [...new Set(entries.map(year))].sort()
  const entriesIn = (name) => entries.filter((entry) => year(entry) === name)
  const tallest = Math.max(...years.map((name) => entriesIn(name).length))

  const columns = years.map((name) => {
    const published = entriesIn(name)
    const segments = types.map((type) => {
      const count = published.filter((entry) => entry.entryType === type).length
      if (count === 0) return ''
      const height = ((count / tallest) * 100).toFixed(2)
      return `<span class="${type}" style="height: ${height}%" title="${typeLabels[type]}: ${count}"></span>`
    })
    return `<div class="chart-year"><div class="chart-bar">${segments.join('')}</div>${escapeHtml(name)}<br>(${published.length})</div>`
  })

  const legend = types
    .filter((type) => entries.some((entry) => entry.entryType === type))
    .map((type) => `<span class="${type}">${typeLabels[type]}</span>`)

  return `<figure class="chart">
<div class="chart-years">
${columns.join('\n')}
</div>
<figcaption>
${legend.join('\n')}
</figcaption>
</figure>`
}

function renderRow(entry) {
  return `<tr data-year="${escapeHtml(year(entry))}" data-type="${-types.indexOf(entry.entryType)}">
<td>${escapeHtml(year(entry))}</td>
<td>${typeLabels[entry.entryType]}</td>
<td>${renderCitation(entry)}
<details><summary>bib</summary><pre>${escapeHtml(entry.source)}</pre></details></td>
</tr>`
}

/** Returns the HTML for the chart, search box and table; newest publications first. */
export function renderBibliography(entries) {
  const sorted = entries.toSorted(
    (a, b) => year(b).localeCompare(year(a)) || types.indexOf(a.entryType) - types.indexOf(b.entryType)
  )
  return `${renderChart(entries)}
<label>Search: <input id="publication-search" type="search"></label>
<table class="publications">
<thead>
<tr>
<th aria-sort="descending"><button data-sort="year">Year</button></th>
<th><button data-sort="type">Type</button></th>
<th>Publication</th>
</tr>
</thead>
<tbody>
${sorted.map(renderRow).join('\n')}
</tbody>
</table>
<script type="module" src="/citations.js"></script>`
}
