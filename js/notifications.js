window.FEST_NOTIF = (function () {
  'use strict';

  const MS_DAY = 24 * 60 * 60 * 1000;

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function evaluateEventCycle(ev, nowDate) {
    const D = window.FEST_DATA;
    const today = startOfDay(nowDate || new Date());
    const year = today.getFullYear();
    const duration = Math.max(1, Number(ev.durationDays) || 1);

    const candidates = [year - 1, year, year + 1].map((y) => {
      const startObj = D.resolveEventDate(ev, y);
      const start = new Date(startObj.year, startObj.month - 1, startObj.day);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + duration - 1);
      const daysUntilStart = Math.round((start - today) / MS_DAY);
      const daysSinceEnd = Math.round((today - end) / MS_DAY);
      return { year: y, start, end, daysUntilStart, daysSinceEnd };
    });

    const active = candidates.find((c) => c.daysUntilStart <= 0 && c.daysSinceEnd <= 0);
    if (active) {
      return { phase: 'today', cycleYear: active.year, start: active.start, end: active.end, daysLeft: 0, daysAgo: 0 };
    }

    const post = candidates.find((c) => c.daysSinceEnd >= 1 && c.daysSinceEnd <= 15);
    if (post) {
      const veryNearPre = candidates.find((c) => c.daysUntilStart >= 1 && c.daysUntilStart <= 3);
      if (!veryNearPre) {
        return { phase: 'post', cycleYear: post.year, start: post.start, end: post.end, daysLeft: 0, daysAgo: post.daysSinceEnd };
      }
    }

    const pre = candidates.find((c) => c.daysUntilStart >= 1 && c.daysUntilStart <= 15);
    if (pre) {
      return { phase: 'pre', cycleYear: pre.year, start: pre.start, end: pre.end, daysLeft: pre.daysUntilStart, daysAgo: 0 };
    }

    const next = candidates.find((c) => c.daysUntilStart > 15) || candidates[2];
    return { phase: 'upcoming', cycleYear: next.year, start: next.start, end: next.end, daysLeft: next.daysUntilStart, daysAgo: 0 };
  }

  function isWithinTimeWindow(settings, nowDate) {
    const now = nowDate || new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = String(settings.windowStart || '09:00').split(':').map(Number);
    const [eh, em] = String(settings.windowEnd || '21:00').split(':').map(Number);
    const startMin = (sh || 0) * 60 + (sm || 0);
    const endMin = (eh || 23) * 60 + (em || 59);
    if (startMin <= endMin) return curMin >= startMin && curMin <= endMin;
    return curMin >= startMin || curMin <= endMin;
  }

  function intervalToMs(intervalKey) {
    if (intervalKey === 'every4h') return 4 * 60 * 60 * 1000;
    if (intervalKey === 'twice') return 12 * 60 * 60 * 1000;
    return 24 * 60 * 60 * 1000;
  }

  function sendNotification({ title, body, eventId, phase, year, lang, includeActions }) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      return Promise.resolve(false);
    }

    const options = {
      body,
      icon: './assets/logo.svg',
      badge: './assets/logo.svg',
      tag: `fest-${eventId}-${phase}-${year}`,
      renotify: true,
      data: { eventId, phase, year }
    };

    if (includeActions) {
      options.actions = [
        { action: 'done', title: window.FEST_I18N.t(lang, 'btnDoneSwitched') },
        { action: 'snooze', title: window.FEST_I18N.t(lang, 'btnStillLeft') }
      ];
    }

    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      return navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, options))
        .then(() => true)
        .catch(() => {
          try {
            new Notification(title, options);
            return true;
          } catch (_) {
            return false;
          }
        });
    }

    try {
      new Notification(title, options);
      return Promise.resolve(true);
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  return { evaluateEventCycle, isWithinTimeWindow, intervalToMs, sendNotification };
})();
