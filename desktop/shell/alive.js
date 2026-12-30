// Injected by the desktop server. Holds one open connection for as long as the page lives,
// so the server knows a child is still learning without timers (which browsers throttle).
(() => {
  const build = '__BUILD__';
  const passive = document.documentElement.hasAttribute('data-passive');
  const page = Math.random().toString(36).slice(2) + Date.now().toString(36);
  let profile = '';
  try {
    profile = localStorage.getItem('puppy-desktop-profile') || page;
    localStorage.setItem('puppy-desktop-profile', profile);
  } catch {}

  const connect = () => {
    const events = new EventSource(`/__puppy/alive?page=${page}&profile=${profile}${passive ? '&passive=1' : ''}`);
    // A newer app version took over the port while this window stayed open.
    events.addEventListener('hello', (e) => { if (e.data !== build) location.reload(); });
    // The app saves its whole state at once, so two live windows would overwrite each other.
    events.addEventListener('takeover', () => location.replace('/__puppy/moved'));
    events.onerror = () => { if (events.readyState === 2) setTimeout(connect, 1000); };
  };
  connect();
  addEventListener('pagehide', () => navigator.sendBeacon('/__puppy/bye'));
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
})();
