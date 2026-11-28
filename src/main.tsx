import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// @ts-ignore
import { registerSW } from 'virtual:pwa-register'

const updateSW = registerSW({
  onNeedRefresh() {
    // When an update is found, tell the new service worker to take over immediately
    updateSW(true);
  }
});

// Smart Reload: If they are actively looking at the app, wait until they 
// put it in the background (or lock their phone) before refreshing.
// This prevents them from losing data if they are actively typing.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload();
  });
}

// Check for updates every time they switch back to the app (from background to foreground)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    updateSW(false);
  }
});

// Also check every 15 minutes just in case they leave it open on a monitor
setInterval(() => {
  updateSW(false); 
}, 15 * 60 * 1000);

if (typeof window !== 'undefined' && window.location.pathname.startsWith('/__')) {
  // If a cached service worker mistakenly served index.html to the Firebase Auth handler,
  // reload the real handler directly from the server to complete OAuth without rendering the app.
  fetch(window.location.href, { cache: 'reload' })
    .then((res) => res.text())
    .then((html) => {
      document.open();
      document.write(html);
      document.close();
    })
    .catch(() => {});
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
