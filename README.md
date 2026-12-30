# insightsoftwareconsortium.org

[![Build](https://github.com/InsightSoftwareConsortium/insightsoftwareconsortium.org/actions/workflows/build.yml/badge.svg)](https://github.com/InsightSoftwareConsortium/insightsoftwareconsortium.org/actions/workflows/build.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/eb97a4fa-5a24-41f7-995c-affeb811763c/deploy-status)](https://app.netlify.com/sites/insightsoftwareconsortium/deploys)
[![Powered by NumFOCUS](https://img.shields.io/badge/powered%20by-NumFOCUS-orange.svg?style=flat&colorA=E1523D&colorB=007D8A)](http://numfocus.org)

Fleek hosted:

  https://isc.on.fleek.co/

Netlify hosted:

  https://insightsoftwareconsortium.netlify.com

[//]: # (numfocus-fiscal-sponsor-attribution)

The Insight Software Consortium (ISC) uses an [open governance model](./GOVERNANCE.md)
and is fiscally sponsored by [NumFOCUS](https://numfocus.org/). Consider making a [tax-deductible donation](https://opencollective.com/itk)
to help the project pay for developer time, professional services, travel,
workshops, and a variety of other needs.

<div align="center">
  <a href="https://numfocus.org/project/itk">
    <img height="60px"
         src="https://raw.githubusercontent.com/numfocus/templates/master/images/numfocus-logo.png"
         align="center">
  </a>
</div>
<br>

# License

It is covered by the Apache License, Version 2.0:

http://www.apache.org/licenses/LICENSE-2.0

# Supporting The ISC

The ISC software projects are fiscally sponsored projects of [NumFOCUS](https://numfocus.org/),
a non-profit dedicated to supporting the open source scientific computing
community. If you want to support ISC's mission to promote open-source,
reproducible scientific image analysis software for education and research,
please consider making a [donation](https://opencollective.com/itk) to support our efforts.

NumFOCUS is 501(c)(3) non-profit charity in the United States; as such,
donations to NumFOCUS are tax-deductible as allowed by law. As with any
donation, you should consult with your personal tax adviser or the IRS about
your particular tax situation.

## Development

The site is plain HTML, CSS and JavaScript. A short [Node.js](https://nodejs.org/) script, with no
dependencies to install, assembles the pages.

```sh
git clone https://github.com/InsightSoftwareConsortium/insightsoftwareconsortium.org
cd insightsoftwareconsortium.org
npm run build   # writes the site to public/
npm test        # builds, then checks internal links and the bibliography parser
npm start       # builds, then serves http://localhost:8000 (needs Python 3)
```

Run `npm run build` again after an edit, then reload the page.

| To change                          | Edit                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------ |
| A page's text                      | `src/pages/<page>.html`                                                              |
| The menu, footer or `<head>`       | `src/layout.html`                                                                    |
| Colors, fonts, spacing             | `static/style.css`                                                                   |
| The citations list                 | `static/citations-visualization/ITKBibliography.bib`                                 |
| How citations are displayed        | `src/bibliography.js` (HTML), `static/citations.js` (search and sorting)             |

To add a page, create `src/pages/<page>.html` with a `<title>` on the first line followed by the
page's content, and link to it from the menu in `src/layout.html`. It is served at `/<page>/`.

To add meeting notes, put the PDF in `static/notes/` and link to it from
`src/pages/meeting-notes.html`. Everything in `static/` is copied to the site as is.
