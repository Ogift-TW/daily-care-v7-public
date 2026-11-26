'use strict';

(() => {
  const announcement = document.querySelector('.announcement');
  const toggle = announcement.querySelector('.announcement-toggle');
  const messages = announcement.querySelectorAll('.announcement-track span');
  let active = false;

  function setPaused(paused) {
    announcement.dataset.paused = String(paused);
    toggle.textContent = paused ? '播放' : '暫停';
    toggle.setAttribute('aria-label', paused ? '播放跑馬燈' : '暫停跑馬燈');
    toggle.setAttribute('aria-pressed', String(paused));
  }

  setPaused(false);
  toggle.hidden = false;
  toggle.addEventListener('click', () => setPaused(announcement.dataset.paused !== 'true'));

  async function refresh() {
    if (active || document.hidden) return;
    active = true;
    try {
      const response = await fetch('/api/announcement', {
        cache: 'no-store', signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return;
      const {text, enabled, mobileFontSize, desktopFontSize} = await response.json();
      const validSize = size => Number.isInteger(size) && size >= 11 && size <= 32;
      if (typeof text !== 'string' || !text.trim() || typeof enabled !== 'boolean'
        || !validSize(mobileFontSize) || !validSize(desktopFontSize)) return;

      messages.forEach(message => {
        if (message.textContent !== text) message.textContent = text;
      });
      const style = document.documentElement.style;
      style.setProperty('--announcement-mobile-font', `${mobileFontSize}px`);
      style.setProperty('--announcement-desktop-font', `${desktopFontSize}px`);
      announcement.hidden = !enabled;
    } catch {
      // Keep the server-rendered or last successfully loaded announcement.
    } finally {
      active = false;
    }
  }

  window.setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', refresh);
})();
