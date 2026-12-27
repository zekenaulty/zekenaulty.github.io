import { useEffect, useRef } from 'react';
import { Box, Button, Link, Stack, Typography } from '@mui/material';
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
    <Box component="section" aria-label="Introduction" sx={{
      position: 'relative', zIndex: 1, textAlign: 'center', px: 2, py: { xs: 7, sm: 11 },
      display: 'grid', placeItems: 'center', minHeight: { xs: '64svh', sm: '66vh' },
    }}>
      <Stack spacing={2.2} alignItems="center" sx={{ maxWidth: 780 }}>
        <Typography variant="overline" sx={{ letterSpacing: '0.16em', color: '#b1c9f7' }}>
          {contact.location} &nbsp; / &nbsp; Remote
        </Typography>
        <Box component="h1" aria-label={contact.name} ref={title} sx={{
          m: 0, font: 'bold clamp(2.25rem, 8vw, 4.8rem)/1.1 Consolas, monospace',
          color: '#f4f7ff', letterSpacing: '-.055em',
        }}>
          {Array.from(contact.name, (char, i) => (
            <span key={i} aria-hidden="true" style={{ display: 'inline-block' }}>
              {char === ' ' ? '\u00a0' : char}
            </span>
          ))}
        </Box>
        <Typography sx={{ fontSize: { xs: '1.1rem', sm: '1.42rem' }, lineHeight: 1.4, color: '#d4e3ff' }}>
          {headline}
        </Typography>
        <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap" justifyContent="center" sx={{ pt: 1.5 }}>
          <Button href="#resume" size="large" variant="contained" sx={{ textTransform: 'none', fontWeight: 700, color: '#091329', px: 3, bgcolor: '#a7c5ff' }}>
            View résumé
          </Button>
          <Button href="/resume/backend-modernization/" variant="outlined" sx={{ textTransform: 'none', color: '#d3e4ff' }}>
            Backend résumé
          </Button>
          <Button href="/coppermine/" variant="outlined" sx={{ textTransform: 'none', color: '#d3e4ff' }}>
            Coppermine case study
          </Button>
        </Stack>
        <Stack direction="row" spacing={3} sx={{ pt: 0.75 }}>
          <Link href={contact.github} underline="hover" color="primary.light">GitHub</Link>
          <Link href={contact.linkedin} underline="hover" color="primary.light">LinkedIn</Link>
        </Stack>
      </Stack>
    </Box>
  );
}
