import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import ChatDrawer from './ChatDrawer.jsx';
import ChatToggleButton from './ChatToggleButton.jsx';

export default function ResumeChat() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hasOpened = window.localStorage?.getItem('chat-opened-once');
    if (!hasOpened) {
      setIsChatOpen(true);
      window.localStorage.setItem('chat-opened-once', '1');
    }
  }, []);

  return (
    <>
      <ChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <Box
        sx={{
          position: 'fixed',
          top: { xs: 14, sm: 18 },
          right: { xs: 12, sm: 24 },
          zIndex: (theme) => theme.zIndex.modal + 4,
          pointerEvents: 'none',
        }}
      >
        <Box sx={{ pointerEvents: 'auto' }}>
          <ChatToggleButton isOpen={isChatOpen} onClick={() => setIsChatOpen((open) => !open)} />
        </Box>
      </Box>
    </>
  );
}
