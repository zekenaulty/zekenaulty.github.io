import { studies } from '../src/data/portfolio/studies.js';
import { contact } from '../src/data/resume/contact.js';

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function studyIndex() {
  return `<section id="case-studies" tabindex="-1">
    <h2>Case studies</h2>
    <ul>${studies.map(({ company, title, href }) =>
      `<li><a href="${escapeHtml(href)}">${escapeHtml(company)} — ${escapeHtml(title)}</a></li>`
    ).join('\n')}</ul>
    <a href="#top">Back to top ↑</a>
  </section>`;
}

function article(study, next) {
  const { company, title, href, lead, role, sections, links = [] } = study;
  const body = sections.map(([heading, ...paragraphs]) =>
    `<h2>${escapeHtml(heading)}</h2>\n` +
    paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('\n')
  ).join('\n');
  const references = links.map(([label, url]) =>
    `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`
  ).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | ${escapeHtml(company)} | Zeke Naulty</title>
  <meta name="description" content="${escapeHtml(lead)}">
  <link rel="canonical" href="${escapeHtml(new URL(href, contact.portfolio).href)}">
  <link rel="stylesheet" href="/case-studies/article.css">
</head>
<body>
  <nav aria-label="Portfolio"><a href="/#case-studies">← Case studies</a><a href="/">Zeke Naulty</a></nav>
  <main>
    <div class="kicker">${escapeHtml(company)} / ${escapeHtml(study.topic)}</div>
    <h1>${escapeHtml(title)}</h1>
    <p class="role">${escapeHtml(role)}</p>
    <p class="lead">${escapeHtml(lead)}</p>
    ${study.slug === 'solid-earth' ? '<img width="368" height="202" src="/case-studies/field-width.svg" alt="The declared field width covers one fifth of the incoming value.">' : ''}
    ${body}
    ${references ? `<aside><h2>Further reading</h2><ul>${references}</ul></aside>` : ''}
  </main>
  <footer><a href="/#case-studies">All case studies</a>
    <a href="${escapeHtml(next.href)}">Next · ${escapeHtml(next.company)} →</a></footer>
</body>
</html>\n`;
}

// Generate one document per new story. The original /coppermine/ page lives in public/.
export function caseStudyPages() {
  const pages = new Map();
  studies.forEach((study, index) => {
    if (study.sections) pages.set(study.href, article(study, studies[(index + 1) % studies.length]));
  });
  return {
    name: 'case-study-pages',
    generateBundle() {
      for (const [href, source] of pages) {
        this.emitFile({ type: 'asset', fileName: href.slice(1) + 'index.html', source });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '').split('?')[0].replace(/\/index\.html$/, '/');
        // Vite serves public files by exact name, while Pages resolves directory indexes.
        if (pathname === '/coppermine/' || pathname === '/coppermine') {
          req.url = '/coppermine/index.html';
          return next();
        }
        const html = pages.get(pathname.endsWith('/') ? pathname : pathname + '/');
        if (!html) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(html);
      });
    },
  };
}
