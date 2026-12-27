import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Container,
  CssBaseline,
  Link,
  Stack,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { workSamples } from './data/resume/workSamples.js';
import BackgroundLayer from './components/BackgroundLayer.jsx';
import ProfileDropdown from './components/ProfileDropdown.jsx';
import ResumeDownloadLinks from './components/ResumeDownloadLinks.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import SummarySection from './components/SummarySection.jsx';
import ExperienceSection from './components/ExperienceSection.jsx';
import SkillsSection from './components/SkillsSection.jsx';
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
  const [matrixEnabled, setMatrixEnabled] = useState(getInitialMatrixState);
  const [matrixHelperText, setMatrixHelperText] = useState('');

  const { headline, about, experiences, skillsPrimary, skillsSecondary, profile } =
    useProfileView(selectedProfileId);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const isMobileUA =
      typeof navigator !== 'undefined' &&
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(
        navigator.userAgent,
      );
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 900;

    if (prefersReducedMotion || isMobileUA || isNarrow) {
      setMatrixHelperText('Animation is off by default on small screens or with reduced motion.');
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
      <Container id="resume" tabIndex={-1} maxWidth="lg" sx={{ py: 6, position: 'relative', zIndex: 1, background: 'transparent' }}>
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
    </ThemeProvider>
  );
}

export default App;
