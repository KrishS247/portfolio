/* ==========================================================================
   KRISH SHAH PORTFOLIO — Ottawa Local Clock
   ========================================================================== */

(() => {
  'use strict';

  const clockEl = document.getElementById('ottawa-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZoneName: 'short'
      });
      clockEl.textContent = fmt.format(now);
    } catch {
      clockEl.textContent = 'Ottawa, ON';
    }
  }

  updateClock();
  setInterval(updateClock, 30000);
})();
