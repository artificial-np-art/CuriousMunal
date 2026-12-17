# Curious Munal

A static learning website. There is no server: open `index.html`, or upload the whole folder to GitHub Pages, Cloudflare Pages or Netlify. See `IMPLEMENTATION-STATUS.md` for what is finished and what is planned.

## What is in the folder
- `assets/` all pictures, the logo and the self-hosted wordmark font. Upload this folder with the pages.
- `*.html` the pages. `styles.css` and `nyt.css` the styling.
- `site.js` shared behaviour (text size, visitor counter, comments, contents list). `app.js` older page scripts.
- `calculators.js`, `quiz.js`, `glossary.js`, `search.js` the interactive tools. `quiz-data.js` and `search-index.js` are generated.
- `config.js` the settings you may need to change. `giscus-theme.css` styles the comment box.
- `sitemap.xml` and `robots.txt` for search engines (generated).
- `tools/` the content data, page bodies, build script and tests.

## Adding or changing content
The shared header, footer and search-engine tags are written into every page by `tools/build.py`, so edit the data once and rebuild. You need Python 3 for the build; the site itself needs nothing.

1. **Glossary term:** add a line to `tools/data_glossary.py`.
2. **Quiz question:** add a line to `tools/data_quiz.py` (the file explains the three question types).
3. **Calculator:** add one entry to the list in `calculators.js`, then add it to the checks in `tools/test_calculators.js`.
4. **Article or lesson:** create the page, add it to `PAGES` in `tools/data_pages.py` (and to `ARTICLES` for a Risk Journal article, which also lists it on the home page).
5. **Run** `python tools/build.py`. This refreshes every page, the glossary, the home-page lists, the search index and the sitemap.
6. **Check** with `node tools/test_calculators.js` and `python tools/qa.py` (the second needs Playwright).

If the site is served from a custom domain, change `BASE` at the top of `tools/data_pages.py` and rebuild, so that canonical links and the sitemap use the right address.

## Settings (`config.js`)
- **Visitor counter (CounterAPI).** CounterAPI's current version requires an access token. In your dashboard create a counter named `curiousmunal-visitors` (or change `counterName`), create an API token with Read and Write permission only, and paste it into `counterToken`. The token is visible in the page code, so never use one with Admin permission. Until a token is added the visitor count is simply hidden.
- **Comments (Giscus).** Tick Discussions in the repository settings, install the Giscus app on the repository, then copy the repo ID and category ID from giscus.app into `config.js`.
- **Contact email.** Put your public address in `contactEmail` and it appears on the contact page.
- **Analytics (optional).** Put your GoatCounter code in `analyticsGoatCounter`. It uses no cookies.

## Text size
The A- and A+ buttons at the top of every page change the text size and remember the choice in that browser.
