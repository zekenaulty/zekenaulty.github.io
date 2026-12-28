import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Container,
  CssBaseline,
  Link,
  Stack,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import './components/portfolio.css';
import { workSamples } from './data/resume/workSamples.js';
import BackgroundLayer from './components/BackgroundLayer.jsx';
import ProfileDropdown from './components/ProfileDropdown.jsx';
import ResumeDownloadLinks from './components/ResumeDownloadLinks.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import SummarySection from './components/SummarySection.jsx';
import ExperienceSection from './components/ExperienceSection.jsx';
import SkillsSection from './components/SkillsSection.jsx';
import CaseStudies from './components/CaseStudies.jsx';
import HomeIntroSection from './components/HomeIntroSection.jsx';
import { CHAT_ENABLED } from './siteConfig.js';
import { useProfileView } from './hooks/useProfileView.js';
import { resumeData } from './data/resume/index.js';

const ResumeChat = CHAT_ENABLED ? lazy(() => import('./components/ResumeChat.jsx')) : null;

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0b1020',
      paper: '#12192a',
    },
    primary: {
      main: '#6aa0ff',
    },
    secondary: {
      main: '#9aa7ff',
    },
  },
  typography: {
    fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
    h3: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 500 },
  },
});

const getInitialMatrixState = () => {
  if (typeof window === 'undefined') return true;
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const isMobileUA =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(
      navigator.userAgent,
    );
  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 900;

  if (prefersReducedMotion) return false;
  if (isMobileUA || isNarrow) return false;
  return true;
};

function App() {
  const [selectedProfileId, setSelectedProfileId] = useState(
    resumeData.profiles.defaultProfileId,
  );
  const [matrixDefault] = useState(getInitialMatrixState);
  const [matrixEnabled, setMatrixEnabled] = useState(matrixDefault);
  const matrixHelperText = matrixDefault
    ? ''
    : 'Animation is off by default on small screens or with reduced motion.';

  const { headline, about, experiences, skillsPrimary, skillsSecondary, profile } =
    useProfileView(selectedProfileId);

  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target === 'case-studies' || target === 'resume') {
      document.getElementById(target)?.scrollIntoView();
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BackgroundLayer matrixEnabled={matrixEnabled} />
      {ResumeChat && (
        <Suspense fallback={null}>
          <ResumeChat />
        </Suspense>
      )}
      <HomeIntroSection headline={headline} />
      <Container component="main" id="resume" tabIndex={-1} maxWidth="lg" sx={{ py: 6, position: 'relative', zIndex: 1, background: 'transparent' }}>
        <Stack spacing={4}>
          <HeaderBar
            name="Zeke Naulty"
            matrixEnabled={matrixEnabled}
            onToggleMatrix={setMatrixEnabled}
            matrixHelperText={matrixHelperText}
          />

          <ProfileDropdown
            profiles={resumeData.profiles.visible}
            value={selectedProfileId}
            onChange={setSelectedProfileId}
          />

          <ResumeDownloadLinks profileId={profile.id} profileLabel={profile.label} />

          <SummarySection key={profile.id} headline={headline} profileLabel={profile.label} paragraphs={about?.paragraphs} />

          {workSamples(profile).length > 0 && (
            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={2}>
              {workSamples(profile).map(({ label, url }) => (
                <Link key={url} href={url} color="primary.light">{label}</Link>
              ))}
            </Stack>
          )}

          <ExperienceSection experiences={experiences} />

          <SkillsSection
            skillsPrimary={skillsPrimary}
            skillsSecondary={skillsSecondary}
          />
        </Stack>
      </Container>
      <CaseStudies />
    </ThemeProvider>
  );
}

export default App;
