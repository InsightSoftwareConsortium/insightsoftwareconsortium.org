// Search and sorting for the publications table. The table itself is written by build.js.
const search = document.querySelector('#publication-search')
const table = document.querySelector('.publications')
const tbody = table.tBodies[0]
const rows = [...tbody.rows].map((row) => ({
  row,
  year: row.dataset.year,
  type: Number(row.dataset.type),
  text: row.textContent.toLowerCase(),
}))

function filterRows() {
  const words = search.value.toLowerCase().split(/\s+/)
  for (const { row, text } of rows) {
    row.hidden = !words.every((word) => text.includes(word))
  }
}

const compare = {
  year: (a, b) => a.year.localeCompare(b.year),
  type: (a, b) => a.type - b.type,
}

// The table arrives newest first. 1 is ascending, -1 is descending.
const direction = { year: -1, type: -1 }

function sortBy(column) {
  const other = column === 'year' ? 'type' : 'year'
  const header = (name) => table.querySelector(`[data-sort=${name}]`).closest('th')

  direction[column] *= -1
  header(column).ariaSort = direction[column] === 1 ? 'ascending' : 'descending'
  header(other).removeAttribute('aria-sort')
  rows.sort(
    (a, b) =>
      direction[column] * compare[column](a, b) || direction[other] * compare[other](a, b)
  )
  tbody.append(...rows.map(({ row }) => row))
}

search.addEventListener('input', filterRows)
for (const button of table.querySelectorAll('[data-sort]')) {
  button.addEventListener('click', () => sortBy(button.dataset.sort))
}
// The browser may restore earlier search text when the visitor navigates back.
filterRows()
