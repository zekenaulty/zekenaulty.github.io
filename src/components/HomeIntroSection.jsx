import { useEffect, useRef } from 'react';
import anime from 'animejs';
import { contact } from '../data/resume/contact.js';

export default function HomeIntroSection({ headline }) {
  const title = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const letters = title.current.querySelectorAll('span');
    const animation = anime({
      targets: letters, opacity: [0, 1], rotate: [-360, 0], scale: [0.5, 1],
      delay: anime.stagger(25), duration: 620, easing: 'easeOutExpo',
    });
    return () => animation.pause();
  }, []);

  return (
    <header className="intro portfolio-width" id="top" tabIndex={-1}>
      <div className="intro-meta">
        <span>{contact.location} / Remote</span>
        <nav aria-label="Elsewhere">
          <a href={contact.github}>GitHub</a>
          <a href={contact.linkedin}>LinkedIn</a>
        </nav>
      </div>
      <h1 aria-label={contact.name} ref={title}>
        {Array.from(contact.name, (char, i) => (
          <span key={i} aria-hidden="true">{char === ' ' ? '\u00a0' : char}</span>
        ))}
      </h1>
      <p>{headline.split(' / ').map((part, i) => (
        <span key={part}>{i > 0 && <span className="intro-slash"> / </span>}{part}</span>
      ))}</p>
      <nav aria-label="Portfolio">
        <a href="#resume">View résumé <span aria-hidden="true">↓</span></a>
        <a href="#case-studies">Case studies <span aria-hidden="true">↓</span></a>
        <a href="/resume/backend-modernization/">Backend résumé <span aria-hidden="true">→</span></a>
      </nav>
    </header>
  );
}
