import { studies } from '../data/portfolio/studies.js';

const icons = {
  iadvantage: <path d="M8 4h8M10 4v6l-6 9q-1 2 1.5 2h13q2.5 0 1.5-2l-6-9V4M8 14h8M11 17h.1M14 18h.1"/>,
  agentica: <path d="M2 12h4l3-8 5 16 3-8h1m3 0h1"/>,
  'prestage-farms': <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1M9 17h6"/>,
  coppermine: <path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>,
};

const Arrow = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function CaseStudies() {
  const [featured, ...more] = studies;
  return (
    <section id="case-studies" aria-labelledby="studies-heading" tabIndex={-1}>
      <div className="portfolio-width">
        <h2 id="studies-heading">Case studies</h2>
        <a className="study-lead" href={featured.href}>
          <div>
            <div className="study-byline">{featured.company} ∕ {featured.topic}</div>
            <h3>{featured.title}</h3>
            <p>{featured.lead}</p>
            <span>Read the study <Arrow /></span>
          </div>
          <img src="/case-studies/field-width.svg" width="368" height="202" alt="" />
        </a>
        <ul>
          {more.map(({ slug, href, title, company, topic }) => (
            <li key={slug}>
              <a className="study-link" href={href}>
                <svg className="study-icon" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"
                  stroke="currentColor" fill="none" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
                  {icons[slug]}
                </svg>
                <div>
                  <div className="study-byline">{company} ∕ {topic}</div>
                  <h3>{title}</h3>
                </div>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
        <a className="studies-return" href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </section>
  );
}
