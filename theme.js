(() => {
  // Start returning visitors in dark mode, then remember their next explicit choice.
  const key = 'site-theme-v2';
  const system = window.matchMedia('(prefers-color-scheme: dark)');

  function readTheme() {
    try {
      const saved = localStorage.getItem(key);
      if (saved === 'light' || saved === 'dark' || saved === 'auto') return saved;
    } catch {
      // Storage can be disabled in private browsing.
    }
    return 'dark';
  }

  let theme = readTheme();

  function applyPalette() {
    const dark = theme === 'auto' ? system.matches : theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }

  // Set the palette before the browser paints the page.
  applyPalette();
  system.addEventListener('change', applyPalette);

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.createElement('div');
    picker.className = 'theme-picker';
    picker.setAttribute('role', 'radiogroup');
    picker.setAttribute('aria-label', 'Appearance');
    picker.innerHTML = `
      <label title="Light mode">
        <input type="radio" name="theme" value="light" aria-label="Light mode">
        <span>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>
          </svg>
        </span>
      </label>
      <label title="Dark mode">
        <input type="radio" name="theme" value="dark" aria-label="Dark mode">
        <span>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M20.8 13.4A9 9 0 0 1 10.6 3.2a9 9 0 1 0 10.2 10.2Z"/>
          </svg>
        </span>
      </label>
      <label title="Follow system appearance">
        <input type="radio" name="theme" value="auto" aria-label="Auto (follow system appearance)">
        <span>Auto</span>
      </label>`;

    picker.addEventListener('change', event => {
      theme = event.target.value;
      applyPalette();
      try {
        localStorage.setItem(key, theme);
      } catch {
        // The selection still works on this page without storage.
      }
    });

    // Keep open tabs and pages restored from the back/forward cache in sync.
    function syncTheme() {
      theme = readTheme();
      applyPalette();
      picker.querySelector(`input[value="${theme}"]`).checked = true;
    }
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) syncTheme();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) syncTheme();
    });
    syncTheme();
    document.querySelector('.nav-inner, .ossa-topbar-inner').append(picker);
  });
})();
