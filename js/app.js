(function () {
  'use strict';

  const STORAGE_KEY = 'festprofile_state_v2';
  const TERMS_VERSION = 1;
  const I18N = window.FEST_I18N;
  const DATA = window.FEST_DATA;
  const FX = window.FEST_EFFECTS;
  const NOTIF = window.FEST_NOTIF;

  const PRESET_SOCIALS = [
    { id: 'github', name: 'GitHub', prefix: 'https://github.com/' },
    { id: 'instagram', name: 'Instagram', prefix: 'https://instagram.com/' },
    { id: 'tiktok', name: 'TikTok', prefix: 'https://www.tiktok.com/@' },
    { id: 'x', name: 'X / Twitter', prefix: 'https://x.com/' },
    { id: 'youtube', name: 'YouTube', prefix: 'https://youtube.com/@' },
    { id: 'discord', name: 'Discord', prefix: 'https://discord.com/users/' },
    { id: 'whatsapp', name: 'WhatsApp', prefix: 'https://wa.me/' },
    { id: 'linkedin', name: 'LinkedIn', prefix: 'https://linkedin.com/in/' },
    { id: 'twitch', name: 'Twitch', prefix: 'https://twitch.tv/' },
    { id: 'threads', name: 'Threads', prefix: 'https://www.threads.net/@' },
    { id: 'bluesky', name: 'Bluesky', prefix: 'https://bsky.app/profile/' },
    { id: 'steam', name: 'Steam', prefix: 'https://steamcommunity.com/id/' },
    { id: 'spotify', name: 'Spotify', prefix: 'https://open.spotify.com/user/' },
    { id: 'reddit', name: 'Reddit', prefix: 'https://reddit.com/u/' },
    { id: 'pinterest', name: 'Pinterest', prefix: 'https://pinterest.com/' },
    { id: 'telegram', name: 'Telegram', prefix: 'https://t.me/' },
    { id: 'facebook', name: 'Facebook', prefix: 'https://facebook.com/' },
    { id: 'snapchat', name: 'Snapchat', prefix: 'https://www.snapchat.com/add/' },
    { id: 'mastodon', name: 'Mastodon', prefix: '' }
  ];

  const ALL_EFFECTS = ['none', 'snow', 'confetti', 'hearts', 'sparkles', 'petals', 'lanterns', 'bats'];
  const ALL_HATS = ['none', 'santa', 'party', 'bunny', 'crown', 'straw', 'witch', 'heart', 'carnival'];

  let deferredInstallPrompt = null;
  let currentTab = 'upcoming';
  let currentFilter = '';
  let obStep = 1;
  let luckyMode = false;
  let userDisabledEffectToday = false;

  function detectCountryFallback(lang) {
    try {
      const full = (navigator.language || '').toUpperCase();
      const parts = full.split('-');
      if (parts.length > 1) {
        const region = parts[1];
        if (DATA.countriesMeta.some((c) => c.code === region)) return region;
      }
      const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
      if (tz.includes('sao_paulo') || tz.includes('bahia') || tz.includes('fortaleza') || tz.includes('recife') || tz.includes('manaus') || tz.includes('belem')) return 'BR';
      if (tz.includes('lisbon')) return 'PT';
      if (tz.includes('madrid')) return 'ES';
      if (tz.includes('mexico')) return 'MX';
      if (tz.includes('buenos_aires')) return 'AR';
      if (tz.includes('bogota')) return 'CO';
      if (tz.includes('santiago')) return 'CL';
      if (tz.includes('lima')) return 'PE';
      if (tz.includes('montevideo')) return 'UY';
      if (tz.includes('london')) return 'GB';
      if (tz.includes('tokyo')) return 'JP';
      if (tz.includes('seoul')) return 'KR';
      if (tz.includes('new_york') || tz.includes('chicago') || tz.includes('los_angeles') || tz.includes('denver')) return 'US';
    } catch (_) {}
    if (lang === 'pt') return 'BR';
    if (lang === 'es') return 'ES';
    return 'US';
  }

  function defaultState() {
    const lang = I18N.detectLanguage();
    return {
      version: 2,
      onboardingCompleted: false,
      termsAcceptedVersion: 0,
      lang,
      country: detectCountryFallback(lang),
      stateCode: '',
      theme: 'auto',
      photoSize: 192,
      birthday: { day: null, month: null },
      defaultPhoto: null,
      socials: [],
      customDates: [],
      eventPrefs: {},
      eventPhotos: {},
      notifications: {
        enabled: true,
        windowStart: '09:00',
        windowEnd: '21:00',
        interval: 'daily',
        lastNotifMap: {},
        cycleStatus: {}
      }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('festprofile_state_v1');
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        birthday: { ...base.birthday, ...(parsed.birthday || {}) },
        notifications: {
          ...base.notifications,
          ...(parsed.notifications || {}),
          lastNotifMap: { ...((parsed.notifications && parsed.notifications.lastNotifMap) || {}) },
          cycleStatus: { ...((parsed.notifications && parsed.notifications.cycleStatus) || {}) }
        },
        eventPrefs: parsed.eventPrefs || {},
        eventPhotos: parsed.eventPhotos || {},
        socials: Array.isArray(parsed.socials) ? parsed.socials : [],
        customDates: Array.isArray(parsed.customDates) ? parsed.customDates : []
      };
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      showToast(t('storageFullToast'));
      return false;
    }
  }

  function t(key, vars) {
    return I18N.t(state.lang, key, vars);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function showToast(msg) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function getEventTitle(ev) {
    if (!ev.title) return '';
    if (typeof ev.title === 'string') return ev.title;
    return ev.title[state.lang] || ev.title.en || ev.title.pt || ev.title.es || '';
  }

  function getEventSearchQuery(ev) {
    if (ev.searchQuery && typeof ev.searchQuery === 'object') {
      return ev.searchQuery[state.lang] || ev.searchQuery.en || ev.searchQuery.pt || getEventTitle(ev);
    }
    return `${getEventTitle(ev)} profile picture ideas`;
  }

  function getStorageUsageKB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || '';
      return Math.round((raw.length * 2) / 1024);
    } catch (_) {
      return 0;
    }
  }

  function isEventNotifyEnabled(ev) {
    const pref = state.eventPrefs[ev.id];
    if (pref && typeof pref.notify === 'boolean') return pref.notify;
    return Boolean(ev.defaultNotify);
  }

  function getActivePhoto(evId) {
    const entry = state.eventPhotos[evId];
    if (!entry || !Array.isArray(entry.items) || !entry.items.length) return null;
    return entry.items.find((it) => it.id === entry.activeId) || entry.items[0];
  }

  function getAllVisibleEvents() {
    const list = [...DATA.global];
    const countryArr = DATA.countries[state.country] || [];
    list.push(...countryArr);
    const stateArr = state.stateCode ? (DATA.states[state.stateCode] || []) : [];
    list.push(...stateArr);

    if (state.birthday && state.birthday.day && state.birthday.month) {
      list.push({
        id: 'user_birthday',
        scope: 'custom',
        month: Number(state.birthday.month),
        day: Number(state.birthday.day),
        durationDays: 1,
        effect: 'confetti',
        hat: 'party',
        defaultNotify: true,
        searchQuery: {
          pt: 'ideias foto de perfil aniversario estetica',
          en: 'birthday aesthetic profile picture ideas',
          es: 'ideas foto de perfil cumpleaños'
        },
        title: { pt: I18N.t('pt', 'myBirthdayTitle'), en: I18N.t('en', 'myBirthdayTitle'), es: I18N.t('es', 'myBirthdayTitle') }
      });
    }

    state.customDates.forEach((cd) => {
      list.push({
        id: cd.id,
        scope: 'custom',
        month: Number(cd.month),
        day: Number(cd.day),
        durationDays: Math.max(1, Number(cd.durationDays) || 1),
        preferredTime: cd.preferredTime || '',
        effect: cd.effect || 'confetti',
        hat: cd.hat || 'party',
        defaultNotify: true,
        searchQuery: { pt: cd.name + ' foto de perfil', en: cd.name + ' profile picture ideas', es: cd.name + ' foto de perfil' },
        title: cd.name,
        isCustomEditable: true
      });
    });

    ['international', 'religious', 'brands', 'celebrities'].forEach((cat) => {
      (DATA.extras[cat] || []).forEach((ev) => list.push(ev));
    });

    return list;
  }

  function getCycleStatusKey(evId, phase, cycleYear) {
    return `${evId}:${phase}:${cycleYear}`;
  }

  function getSortedEventsByNext(events) {
    const now = new Date();
    return events
      .map((ev) => ({ ev, cycle: NOTIF.evaluateEventCycle(ev, now) }))
      .sort((a, b) => {
        const rank = { today: 0, pre: 1, post: 2, upcoming: 3 };
        const ra = rank[a.cycle.phase] ?? 9;
        const rb = rank[b.cycle.phase] ?? 9;
        if (ra !== rb) return ra - rb;
        if (a.cycle.phase === 'pre') return a.cycle.daysLeft - b.cycle.daysLeft;
        if (a.cycle.phase === 'post') return a.cycle.daysAgo - b.cycle.daysAgo;
        return a.cycle.daysLeft - b.cycle.daysLeft;
      });
  }

  function formatEventDate(dObj) {
    const loc = state.lang === 'pt' ? 'pt-BR' : (state.lang === 'es' ? 'es-ES' : 'en-US');
    return new Intl.DateTimeFormat(loc, { day: '2-digit', month: 'short' }).format(dObj);
  }

  function applyTheme() {
    if (state.theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else if (state.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function updateStaticTranslations() {
    document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    const searchInput = document.getElementById('googleSearchInput');
    if (searchInput) searchInput.placeholder = t('searchIdeasPh');
    const filterInput = document.getElementById('filterInput');
    if (filterInput) filterInput.placeholder = t('filterPh');
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === state.lang);
    });
    const loc = state.lang === 'pt' ? 'pt-BR' : (state.lang === 'es' ? 'es-ES' : 'en-US');
    const sub = document.getElementById('headerSubDate');
    if (sub) {
      sub.textContent = new Intl.DateTimeFormat(loc, { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date());
    }
  }

  function detectAdaptiveVibe() {
    if (luckyMode) return;
    const all = getAllVisibleEvents();
    const todayMatch = all.find((ev) => NOTIF.evaluateEventCycle(ev).phase === 'today' && (ev.scope !== 'extra' || isEventNotifyEnabled(ev) || ev.effect !== 'none'));
    if (todayMatch) {
      FX.applyLogoHat(todayMatch.hat || 'party');
      if (!userDisabledEffectToday && todayMatch.effect && todayMatch.effect !== 'none') {
        FX.start(todayMatch.effect);
      } else {
        FX.stop();
      }
      return;
    }
    const preNotify = getSortedEventsByNext(all).find((x) => x.cycle.phase === 'pre' && isEventNotifyEnabled(x.ev));
    if (preNotify && preNotify.ev.hat && preNotify.ev.hat !== 'none') {
      FX.applyLogoHat(preNotify.ev.hat);
    } else {
      FX.applyLogoHat('none');
    }
    if (!userDisabledEffectToday) FX.stop();
  }

  function runNotificationScheduler() {
    if (!state.onboardingCompleted) return;
    if (!state.notifications.enabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    if (!NOTIF.isWithinTimeWindow(state.notifications)) return;

    const nowMs = Date.now();
    const minInterval = NOTIF.intervalToMs(state.notifications.interval);
    const all = getAllVisibleEvents();

    for (const ev of all) {
      if (!isEventNotifyEnabled(ev)) continue;
      const cycle = NOTIF.evaluateEventCycle(ev);
      if (cycle.phase !== 'pre' && cycle.phase !== 'today' && cycle.phase !== 'post') continue;

      const cKey = getCycleStatusKey(ev.id, cycle.phase, cycle.cycleYear);
      if (state.notifications.cycleStatus[cKey] === 'done') continue;

      const lastSent = Number(state.notifications.lastNotifMap[cKey] || 0);
      if (nowMs - lastSent < minInterval) continue;

      const name = getEventTitle(ev);
      const body = cycle.phase === 'pre'
        ? t('notifPreBody', { d: cycle.daysLeft })
        : cycle.phase === 'today'
          ? t('notifTodayBody')
          : t('notifPostBody', { d: cycle.daysAgo });

      state.notifications.lastNotifMap[cKey] = nowMs;
      saveState();

      NOTIF.sendNotification({
        title: `${t('appName')} — ${name}`,
        body,
        eventId: ev.id,
        phase: cycle.phase,
        year: cycle.cycleYear,
        lang: state.lang,
        includeActions: cycle.phase === 'pre' || cycle.phase === 'post'
      });
      break;
    }
  }

  function handleUrlNotificationParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const eventId = params.get('event');
      const phase = params.get('phase');
      const year = params.get('year');
      const action = params.get('action');
      if (!eventId) return;

      // Clear query string cleanly so reload doesn't repeat action
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (action === 'done' && phase && year) {
        const cKey = getCycleStatusKey(eventId, phase, year);
        state.notifications.cycleStatus[cKey] = 'done';
        saveState();
        showToast(t('savedToast'));
      } else if (action === 'snooze') {
        showToast(t('btnStillLeft'));
      } else if (state.onboardingCompleted) {
        setTimeout(() => {
          if (phase === 'post') openDefaultPhotoModal();
          else openEventModal(eventId);
        }, 120);
      }
    } catch (_) {}
  }

  function resizeImageFile(file, targetSize) {
    return new Promise((resolve, reject) => {
      const size = Number(targetSize) || state.photoSize || 192;
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const ctx = c.getContext('2d');
          const ratio = Math.max(size / img.width, size / img.height);
          const sw = size / ratio;
          const sh = size / ratio;
          const sx = (img.width - sw) / 2;
          const sy = (img.height - sh) / 2;
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
          resolve(c.toDataURL('image/webp', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new Blob([u8arr], { type: mime });
  }

  function downloadImage(src, filename) {
    if (!src) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = filename || 'festprofile-photo.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyImage(src) {
    if (!src) return;
    try {
      if (!navigator.clipboard || !window.ClipboardItem) throw new Error('unsupported');
      let blob;
      if (src.startsWith('data:')) {
        const rawBlob = dataUrlToBlob(src);
        const img = new Image();
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
          img.src = src;
        });
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        blob = await new Promise((res) => c.toBlob(res, 'image/png'));
        if (!blob) blob = rawBlob;
      } else {
        const resp = await fetch(src);
        blob = await resp.blob();
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast(t('copiedToast'));
    } catch (_) {
      showToast(t('copyFallbackToast'));
    }
  }

  function getSocialUrl(s) {
    const h = String(s.handle || '').trim();
    if (!h) return '#';
    if (h.startsWith('http://') || h.startsWith('https://')) return h;
    const clean = h.replace(/^@/, '');
    const preset = PRESET_SOCIALS.find((p) => p.id === s.platformId);
    if (preset && preset.prefix) return preset.prefix + clean;
    return 'https://' + clean;
  }

  function getSocialAvatar(s) {
    const h = String(s.handle || '').trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').split('/')[0];
    if (s.platformId === 'github' && h) {
      return `https://github.com/${encodeURIComponent(h)}.png?size=128`;
    }
    return s.avatarUrl || '';
  }

  function iconBadge(ev) {
    const map = { snow: '❄', confetti: '🎉', hearts: '♥', sparkles: '✦', petals: '❀', lanterns: '🏮', bats: '🍂' };
    return map[ev.effect] || '◎';
  }

  function renderViews() {
    updateStaticTranslations();
    applyTheme();

    const landing = document.getElementById('viewLanding');
    const ob = document.getElementById('viewOnboarding');
    const dash = document.getElementById('viewDashboard');

    if (!state.onboardingCompleted && !document.body.dataset.inOnboarding) {
      landing.classList.remove('hidden');
      ob.classList.add('hidden');
      dash.classList.add('hidden');
      const goDashBtn = document.getElementById('goDashboardBtn');
      if (goDashBtn) goDashBtn.classList.add('hidden');
    } else if (document.body.dataset.inOnboarding === '1') {
      landing.classList.add('hidden');
      ob.classList.remove('hidden');
      dash.classList.add('hidden');
      renderOnboarding();
    } else {
      landing.classList.add('hidden');
      ob.classList.add('hidden');
      dash.classList.remove('hidden');
      renderDashboard();
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    const iosTip = document.getElementById('iosInstallTip');
    if (iosTip) iosTip.classList.toggle('hidden', !(isIos && !isStandalone && !state.onboardingCompleted));
  }

  function renderOnboarding() {
    const ob = document.getElementById('viewOnboarding');
    const total = 5;
    const pct = (obStep / total) * 100;

    let bodyHtml = '';
    if (obStep === 1) {
      bodyHtml = `
        <h2>${escapeHtml(t('obStep1Title'))}</h2>
        <p class="ob-desc">${escapeHtml(t('obStep1Desc'))}</p>
        <div class="choice-grid">
          <button type="button" class="choice-card ${state.lang === 'pt' ? 'selected' : ''}" data-ob-lang="pt">🇧🇷 Português</button>
          <button type="button" class="choice-card ${state.lang === 'en' ? 'selected' : ''}" data-ob-lang="en">🇺🇸 English</button>
          <button type="button" class="choice-card ${state.lang === 'es' ? 'selected' : ''}" data-ob-lang="es">🇪🇸 Español</button>
        </div>
      `;
    } else if (obStep === 2) {
      const countryOpts = DATA.countriesMeta
        .map((c) => `<option value="${c.code}" ${c.code === state.country ? 'selected' : ''}>${c.flag} ${escapeHtml(c.name[state.lang] || c.name.en)}</option>`)
        .join('');
      const statesList = DATA.statesMeta[state.country] || [];
      const stateOpts = `<option value="">${escapeHtml(t('stateOptional'))}</option>` +
        statesList.map((st) => `<option value="${st.code}" ${st.code === state.stateCode ? 'selected' : ''}>${escapeHtml(st.name)}</option>`).join('');
      bodyHtml = `
        <h2>${escapeHtml(t('obStep2Title'))}</h2>
        <p class="ob-desc">${escapeHtml(t('obStep2Desc'))}</p>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('countryLabel'))}</label>
            <select class="select" id="obCountrySelect">${countryOpts}</select>
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('stateLabel'))}</label>
            <select class="select" id="obStateSelect" ${statesList.length ? '' : 'disabled'}>${stateOpts}</select>
          </div>
        </div>
      `;
    } else if (obStep === 3) {
      const avatarHtml = state.defaultPhoto ? `<img src="${state.defaultPhoto}" alt="">` : '<span>☺</span>';
      bodyHtml = `
        <h2>${escapeHtml(t('obStep3Title'))}</h2>
        <p class="ob-desc">${escapeHtml(t('obStep3Desc'))}</p>
        <label class="field-label">${escapeHtml(t('birthdayLabel'))}</label>
        <div class="form-row">
          <input type="number" min="1" max="31" class="input" id="obBirthDay" placeholder="${escapeHtml(t('dayPlaceholder'))}" value="${state.birthday.day || ''}">
          <input type="number" min="1" max="12" class="input" id="obBirthMonth" placeholder="${escapeHtml(t('monthPlaceholder'))}" value="${state.birthday.month || ''}">
        </div>
        <label class="field-label">${escapeHtml(t('defaultPhotoLabel'))}</label>
        <div class="avatar-upload-box">
          <div class="avatar-preview">${avatarHtml}</div>
          <div style="flex:1;min-width:140px;">
            <label class="btn btn-surface btn-sm" style="cursor:pointer;">
              ${escapeHtml(t('uploadPhotoBtn'))}
              <input type="file" accept="image/*" id="obDefaultPhotoInput" hidden>
            </label>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:6px;">${escapeHtml(t('photoHint'))}</div>
          </div>
        </div>
        <div style="margin-top:12px;">
          <label class="field-label">${escapeHtml(t('resolutionLabel'))}</label>
          <select class="select" id="obPhotoSize">
            <option value="192" ${state.photoSize === 192 ? 'selected' : ''}>192×192 (Leve / Recommended)</option>
            <option value="512" ${state.photoSize === 512 ? 'selected' : ''}>512×512 (HD)</option>
          </select>
        </div>
      `;
    } else if (obStep === 4) {
      const rowsHtml = state.socials.map((s, idx) => `
        <div class="social-input-row">
          <strong>${escapeHtml(s.name)}</strong>
          <input class="input" type="text" data-ob-social-handle="${idx}" value="${escapeHtml(s.handle || '')}" placeholder="${escapeHtml(t('socialHandlePh'))}">
          <button type="button" class="btn btn-ghost btn-sm" data-ob-remove-social="${idx}">×</button>
        </div>
      `).join('');
      const quickBtns = PRESET_SOCIALS.slice(0, 8)
        .filter((p) => !state.socials.some((s) => s.platformId === p.id))
        .map((p) => `<button type="button" class="btn btn-surface btn-sm" data-ob-add-preset="${p.id}">+ ${p.name}</button>`)
        .join('');
      bodyHtml = `
        <h2>${escapeHtml(t('obStep4Title'))}</h2>
        <p class="ob-desc">${escapeHtml(t('obStep4Desc'))}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${quickBtns}</div>
        <div class="social-inputs-list">${rowsHtml || `<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">${escapeHtml(t('noSocialsYet'))}</p>`}</div>
        <div class="form-row">
          <input class="input" id="obCustomSocialName" placeholder="${escapeHtml(t('socialNamePh'))}">
          <input class="input" id="obCustomSocialHandle" placeholder="${escapeHtml(t('socialHandlePh'))}">
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="obAddCustomSocialBtn">+ ${escapeHtml(t('addCustomSocial'))}</button>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;">${escapeHtml(t('socialAutoNote'))}</p>
      `;
    } else {
      bodyHtml = `
        <h2>${escapeHtml(t('obStep5Title'))}</h2>
        <p class="ob-desc">${escapeHtml(t('obStep5Desc'))}</p>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('windowStartLabel'))}</label>
            <input type="time" class="input" id="obWinStart" value="${state.notifications.windowStart || '09:00'}">
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('windowEndLabel'))}</label>
            <input type="time" class="input" id="obWinEnd" value="${state.notifications.windowEnd || '21:00'}">
          </div>
        </div>
        <label class="field-label">${escapeHtml(t('intervalLabel'))}</label>
        <select class="select" id="obInterval" style="margin-bottom:12px;">
          <option value="daily" ${state.notifications.interval === 'daily' ? 'selected' : ''}>${escapeHtml(t('intDaily'))}</option>
          <option value="twice" ${state.notifications.interval === 'twice' ? 'selected' : ''}>${escapeHtml(t('intTwice'))}</option>
          <option value="every4h" ${state.notifications.interval === 'every4h' ? 'selected' : ''}>${escapeHtml(t('intEvery4h'))}</option>
        </select>
        <label class="toggle-row" style="margin-bottom:12px;">
          <span>${escapeHtml(t('enableAlertsLabel'))}</span>
          <input type="checkbox" id="obEnableAlerts" ${state.notifications.enabled ? 'checked' : ''}>
        </label>
        <button type="button" class="btn btn-secondary btn-sm" id="obReqNotifBtn">${escapeHtml(t('allowNotifBtn'))}</button>
      `;
    }

    ob.innerHTML = `
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="step-meta">
        <span>${escapeHtml(t('stepLabel', { n: obStep, total }))}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="obSkipBtn">${escapeHtml(t('skipBtn'))}</button>
      </div>
      ${bodyHtml}
      <div class="ob-footer">
        <button type="button" class="btn btn-surface" id="obBackBtn">${escapeHtml(t('backBtn'))}</button>
        <button type="button" class="btn btn-primary" id="obNextBtn">${escapeHtml(obStep < total ? t('nextBtn') : t('finishBtn'))}</button>
      </div>
    `;

    ob.querySelectorAll('[data-ob-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-ob-lang');
        saveState();
        updateStaticTranslations();
        renderOnboarding();
      });
    });

    const countrySel = ob.querySelector('#obCountrySelect');
    if (countrySel) {
      countrySel.addEventListener('change', () => {
        state.country = countrySel.value;
        state.stateCode = '';
        saveState();
        renderOnboarding();
      });
    }
    const stateSel = ob.querySelector('#obStateSelect');
    if (stateSel) {
      stateSel.addEventListener('change', () => {
        state.stateCode = stateSel.value;
        saveState();
      });
    }

    const bd = ob.querySelector('#obBirthDay');
    const bm = ob.querySelector('#obBirthMonth');
    if (bd) bd.addEventListener('change', () => { state.birthday.day = bd.value ? Math.min(31, Math.max(1, Number(bd.value))) : null; saveState(); });
    if (bm) bm.addEventListener('change', () => { state.birthday.month = bm.value ? Math.min(12, Math.max(1, Number(bm.value))) : null; saveState(); });

    const photoSizeSel = ob.querySelector('#obPhotoSize');
    if (photoSizeSel) photoSizeSel.addEventListener('change', () => { state.photoSize = Number(photoSizeSel.value) || 192; saveState(); });

    const fileInput = ob.querySelector('#obDefaultPhotoInput');
    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        if (!fileInput.files || !fileInput.files[0]) return;
        try {
          state.defaultPhoto = await resizeImageFile(fileInput.files[0], state.photoSize);
          saveState();
          renderOnboarding();
        } catch (_) {
          showToast(t('importErrorToast'));
        }
      });
    }

    ob.querySelectorAll('[data-ob-add-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-ob-add-preset');
        const p = PRESET_SOCIALS.find((x) => x.id === pid);
        if (p && !state.socials.some((s) => s.platformId === p.id)) {
          state.socials.push({ id: 'soc_' + Date.now() + Math.random(), platformId: p.id, name: p.name, handle: '' });
          saveState();
          renderOnboarding();
        }
      });
    });

    ob.querySelectorAll('[data-ob-social-handle]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.getAttribute('data-ob-social-handle'));
        if (state.socials[i]) {
          state.socials[i].handle = inp.value.trim();
          saveState();
        }
      });
    });

    ob.querySelectorAll('[data-ob-remove-social]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-ob-remove-social'));
        state.socials.splice(i, 1);
        saveState();
        renderOnboarding();
      });
    });

    const addCustomSoc = ob.querySelector('#obAddCustomSocialBtn');
    if (addCustomSoc) {
      addCustomSoc.addEventListener('click', () => {
        const name = (ob.querySelector('#obCustomSocialName').value || '').trim();
        const handle = (ob.querySelector('#obCustomSocialHandle').value || '').trim();
        if (!name) return;
        state.socials.push({ id: 'soc_' + Date.now(), platformId: 'custom', name, handle });
        saveState();
        renderOnboarding();
      });
    }

    const ws = ob.querySelector('#obWinStart');
    const we = ob.querySelector('#obWinEnd');
    const intSel = ob.querySelector('#obInterval');
    const enAl = ob.querySelector('#obEnableAlerts');
    if (ws) ws.addEventListener('change', () => { state.notifications.windowStart = ws.value; saveState(); });
    if (we) we.addEventListener('change', () => { state.notifications.windowEnd = we.value; saveState(); });
    if (intSel) intSel.addEventListener('change', () => { state.notifications.interval = intSel.value; saveState(); });
    if (enAl) enAl.addEventListener('change', () => { state.notifications.enabled = enAl.checked; saveState(); });

    const reqBtn = ob.querySelector('#obReqNotifBtn');
    if (reqBtn) reqBtn.addEventListener('click', requestNotificationPermission);

    ob.querySelector('#obSkipBtn').addEventListener('click', () => {
      if (obStep < total) {
        obStep += 1;
        renderOnboarding();
      } else {
        completeOnboarding();
      }
    });

    ob.querySelector('#obBackBtn').addEventListener('click', () => {
      if (obStep > 1) {
        obStep -= 1;
        renderOnboarding();
      } else {
        delete document.body.dataset.inOnboarding;
        renderViews();
      }
    });

    ob.querySelector('#obNextBtn').addEventListener('click', () => {
      if (obStep < total) {
        obStep += 1;
        renderOnboarding();
      } else {
        completeOnboarding();
      }
    });
  }

  function completeOnboarding() {
    state.onboardingCompleted = true;
    saveState();
    delete document.body.dataset.inOnboarding;
    detectAdaptiveVibe();
    renderViews();
    runNotificationScheduler();
  }

  async function requestNotificationPermission() {
    if (typeof Notification === 'undefined') {
      showToast(t('notifUnsupported'));
      return;
    }
    try {
      const res = await Notification.requestPermission();
      if (res === 'granted') {
        showToast(t('notifAllowed'));
        runNotificationScheduler();
      } else {
        showToast(t('notifDenied'));
      }
    } catch (_) {
      showToast(t('notifUnsupported'));
    }
  }

  function renderDashboard() {
    const all = getAllVisibleEvents();
    const sorted = getSortedEventsByNext(all.filter((ev) => ev.scope !== 'extra' || isEventNotifyEnabled(ev)));

    renderSpotlight(sorted);
    renderSocialBar();

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === currentTab);
    });

    const toggleFxBtn = document.getElementById('toggleEffectBtn');
    if (toggleFxBtn) {
      toggleFxBtn.textContent = FX.current() !== 'none' ? t('stopEffectBtn') : t('viewEffectBtn');
    }

    renderEventsTab();
  }

  function renderSpotlight(sorted) {
    const container = document.getElementById('spotlightContainer');
    if (!container) return;

    const activeItem = sorted.find((x) => x.cycle.phase === 'today' || x.cycle.phase === 'post' || x.cycle.phase === 'pre') || sorted[0];
    if (!activeItem) {
      container.innerHTML = '';
      return;
    }

    const { ev, cycle } = activeItem;
    const name = getEventTitle(ev);
    const activePhoto = getActivePhoto(ev.id);
    const thumbSrc = cycle.phase === 'post' ? (state.defaultPhoto || '') : (activePhoto ? activePhoto.src : '');
    const cKey = getCycleStatusKey(ev.id, cycle.phase, cycle.cycleYear);
    const done = state.notifications.cycleStatus[cKey] === 'done';

    let eyebrow = '';
    let title = name;
    let desc = '';
    let cls = '';
    if (cycle.phase === 'today') {
      eyebrow = t('todayLabel');
      title = t('spotlightTodayTitle', { name });
      desc = formatEventDate(cycle.start);
    } else if (cycle.phase === 'post' && !done) {
      eyebrow = t('daysAgo', { d: cycle.daysAgo });
      title = t('spotlightPostTitle', { d: cycle.daysAgo, name });
      desc = t('spotlightPostDesc');
      cls = 'phase-post';
    } else if (cycle.phase === 'pre' && !done) {
      eyebrow = t('daysLeft', { d: cycle.daysLeft });
      title = t('spotlightPreTitle', { d: cycle.daysLeft });
      desc = `${name} · ${t('spotlightPreDesc')}`;
    } else {
      eyebrow = t('navUpcoming');
      title = name;
      desc = t('spotlightIdleDesc', { name, d: cycle.daysLeft });
    }

    const actionBtns = [];
    if (cycle.phase === 'post' && !done) {
      actionBtns.push(`<button type="button" class="btn btn-primary btn-sm" id="spotRevertBtn">${escapeHtml(t('btnRevertDefault'))}</button>`);
      actionBtns.push(`<button type="button" class="btn btn-secondary btn-sm" id="spotDoneBtn">${escapeHtml(t('btnDoneSwitched'))}</button>`);
    } else if (cycle.phase === 'pre' && !done) {
      actionBtns.push(`<button type="button" class="btn btn-primary btn-sm" id="spotManageBtn">${escapeHtml(t('btnOpenEvent'))}</button>`);
      actionBtns.push(`<button type="button" class="btn btn-secondary btn-sm" id="spotDoneBtn">${escapeHtml(t('btnDoneSwitched'))}</button>`);
    } else {
      actionBtns.push(`<button type="button" class="btn btn-primary btn-sm" id="spotManageBtn">${escapeHtml(t('btnOpenEvent'))}</button>`);
    }

    container.innerHTML = `
      <div class="spotlight ${cls}">
        <div class="spotlight-left">
          <div class="spotlight-thumb">${thumbSrc ? `<img src="${thumbSrc}" alt="">` : iconBadge(ev)}</div>
          <div>
            <span class="spotlight-eyebrow">${escapeHtml(eyebrow)}</span>
            <h2>${escapeHtml(title)}</h2>
            <p>${escapeHtml(desc)}</p>
          </div>
        </div>
        <div class="spotlight-actions">${actionBtns.join('')}</div>
      </div>
    `;

    const mb = document.getElementById('spotManageBtn');
    if (mb) mb.addEventListener('click', () => openEventModal(ev.id));
    const rb = document.getElementById('spotRevertBtn');
    if (rb) rb.addEventListener('click', openDefaultPhotoModal);
    const db = document.getElementById('spotDoneBtn');
    if (db) {
      db.addEventListener('click', () => {
        state.notifications.cycleStatus[cKey] = 'done';
        saveState();
        showToast(t('savedToast'));
        renderDashboard();
      });
    }
  }

  function renderSocialBar() {
    const el = document.getElementById('socialChipsContainer');
    if (!el) return;
    if (!state.socials.length) {
      el.innerHTML = `<span style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(t('noSocialsYet'))}</span>`;
      return;
    }
    el.innerHTML = state.socials.map((s) => {
      const av = getSocialAvatar(s);
      const url = getSocialUrl(s);
      const initials = escapeHtml((s.name || '?').slice(0, 2).toUpperCase());
      return `
        <a class="social-chip" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
          <span class="social-chip-avatar">${av ? `<img src="${escapeHtml(av)}" alt="" onerror="this.remove()">` : initials}</span>
          <span>${escapeHtml(s.name)}</span>
        </a>
      `;
    }).join('');
  }

  function buildEventCardHtml(ev, cycle) {
    const name = getEventTitle(ev);
    const activePhoto = getActivePhoto(ev.id);
    const photosCount = (state.eventPhotos[ev.id] && state.eventPhotos[ev.id].items.length) || 0;
    const notifyOn = isEventNotifyEnabled(ev);

    let whenLabel = '';
    if (cycle.phase === 'today') whenLabel = t('todayLabel');
    else if (cycle.phase === 'post') whenLabel = t('daysAgo', { d: cycle.daysAgo });
    else if (cycle.daysLeft === 1) whenLabel = t('tomorrowLabel');
    else whenLabel = t('daysLeft', { d: cycle.daysLeft });

    const durBadge = ev.durationDays > 1 ? `<span class="badge">${escapeHtml(t('durationDays', { d: ev.durationDays }))}</span>` : '';
    const photoBadge = photosCount > 0 ? `<span class="badge badge-secondary">${escapeHtml(t('linkedPhotosCount', { n: photosCount }))}</span>` : '';
    const notifBadge = `<span class="badge ${notifyOn ? 'badge-primary' : ''}">${escapeHtml(notifyOn ? t('notifyOn') : t('notifyOff'))}</span>`;
    const cls = cycle.phase === 'today' ? 'is-today' : (cycle.phase === 'pre' ? 'is-pre' : '');

    return `
      <article class="event-card ${cls}" data-open-event="${escapeHtml(ev.id)}">
        <div class="event-top">
          <div class="event-thumb">${activePhoto ? `<img src="${activePhoto.src}" alt="">` : iconBadge(ev)}</div>
          <div class="event-info">
            <h4>${escapeHtml(name)}</h4>
            <div class="event-date-str">${escapeHtml(formatEventDate(cycle.start))} · ${escapeHtml(whenLabel)}</div>
          </div>
        </div>
        <div class="event-badges">
          ${notifBadge}
          ${durBadge}
          ${photoBadge}
        </div>
      </article>
    `;
  }

  function renderEventsTab() {
    const container = document.getElementById('eventsContainer');
    if (!container) return;

    const q = currentFilter.trim().toLowerCase();
    const matchFilter = (ev) => !q || getEventTitle(ev).toLowerCase().includes(q);

    if (currentTab === 'extras') {
      const groups = [
        { key: 'international', label: t('extrasCatInternational') },
        { key: 'religious', label: t('extrasCatReligious'), note: t('extrasMoonNote') },
        { key: 'brands', label: t('extrasCatBrands') },
        { key: 'celebrities', label: t('extrasCatCelebrities') }
      ];

      container.innerHTML = `<div class="accordion">` + groups.map((g, idx) => {
        let items = (DATA.extras[g.key] || []).filter(matchFilter);
        if (g.key === 'celebrities') {
          items = [...items].sort((a, b) => {
            const ac = a.country === state.country ? 0 : 1;
            const bc = b.country === state.country ? 0 : 1;
            return ac - bc;
          });
        }
        const sorted = getSortedEventsByNext(items);
        const cards = sorted.length
          ? `<div class="events-grid">${sorted.map(({ ev, cycle }) => buildEventCardHtml(ev, cycle)).join('')}</div>`
          : `<p style="font-size:0.86rem;color:var(--text-muted);">${escapeHtml(t('noEventsHere'))}</p>`;
        return `
          <details class="extra-group" ${idx === 0 || q ? 'open' : ''}>
            <summary>${escapeHtml(g.label)} (${sorted.length})</summary>
            <div class="extra-group-body">
              ${g.note ? `<p class="extra-note">${escapeHtml(g.note)}</p>` : ''}
              ${cards}
            </div>
          </details>
        `;
      }).join('') + `</div>`;
    } else {
      let items = getAllVisibleEvents().filter(matchFilter);
      if (currentTab === 'upcoming') {
        items = items.filter((ev) => ev.scope !== 'extra' || isEventNotifyEnabled(ev));
      } else if (currentTab === 'global') {
        items = items.filter((ev) => ev.scope === 'global');
      } else if (currentTab === 'country') {
        items = items.filter((ev) => ev.scope === 'country');
      } else if (currentTab === 'state') {
        items = items.filter((ev) => ev.scope === 'state');
      } else if (currentTab === 'custom') {
        items = items.filter((ev) => ev.scope === 'custom');
      }
      const sorted = getSortedEventsByNext(items);
      container.innerHTML = sorted.length
        ? `<div class="events-grid">${sorted.map(({ ev, cycle }) => buildEventCardHtml(ev, cycle)).join('')}</div>`
        : `<p style="text-align:center;padding:24px;color:var(--text-muted);">${escapeHtml(t('noEventsHere'))}</p>`;
    }

    container.querySelectorAll('[data-open-event]').forEach((card) => {
      card.addEventListener('click', () => openEventModal(card.getAttribute('data-open-event')));
    });
  }

  function openModal({ title, bodyHtml, footerHtml, onMount }) {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-overlay" id="activeModalOverlay">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>${escapeHtml(title)}</h3>
            <button type="button" class="icon-close" id="modalCloseX" aria-label="${escapeHtml(t('closeBtn'))}">×</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('modalCloseX').addEventListener('click', close);
    document.getElementById('activeModalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'activeModalOverlay') close();
    });
    if (onMount) onMount(root, close);
  }

  function openEventModal(eventId) {
    const ev = getAllVisibleEvents().find((x) => x.id === eventId);
    if (!ev) return;

    const cycle = NOTIF.evaluateEventCycle(ev);
    const name = getEventTitle(ev);
    const entry = state.eventPhotos[ev.id] || { activeId: null, items: [] };
    const notifyOn = isEventNotifyEnabled(ev);
    const googleUrl = 'https://www.google.com/search?q=' + encodeURIComponent(getEventSearchQuery(ev));

    const galleryHtml = entry.items.map((item) => {
      const isActive = item.id === entry.activeId || (!entry.activeId && entry.items[0] === item);
      return `
        <div class="photo-tile ${isActive ? 'active' : ''}">
          <img src="${item.src}" alt="">
          <div class="photo-tile-actions">
            ${isActive ? `<span class="badge badge-primary">${escapeHtml(t('activePhotoBadge'))}</span>` : `<button type="button" data-use-photo="${item.id}">${escapeHtml(t('setAsActive'))}</button>`}
            <button type="button" data-dl-photo="${item.id}">${escapeHtml(t('downloadBtn'))}</button>
            <button type="button" data-cp-photo="${item.id}">${escapeHtml(t('copyBtn'))}</button>
            <button type="button" data-del-photo="${item.id}">×</button>
          </div>
        </div>
      `;
    }).join('');

    const bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="badge badge-primary">${escapeHtml(formatEventDate(cycle.start))} · ${ev.durationDays || 1}d</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <a class="btn btn-surface btn-sm" href="${escapeHtml(googleUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('googleIdeasLink'))}</a>
          <button type="button" class="btn btn-secondary btn-sm" id="modalPreviewFxBtn">${escapeHtml(t('viewEffectBtn'))}</button>
        </div>
      </div>

      <label class="toggle-row">
        <span>${escapeHtml(t('eventNotifyToggle'))}</span>
        <input type="checkbox" id="evNotifyCheck" ${notifyOn ? 'checked' : ''}>
      </label>

      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${escapeHtml(t('eventModalPhotos'))}</strong>
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            + ${escapeHtml(t('addEventPhotoBtn'))}
            <input type="file" accept="image/*" id="evAddPhotoInput" hidden>
          </label>
        </div>
        ${entry.items.length ? `<div class="photo-gallery">${galleryHtml}</div>` : `<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">${escapeHtml(t('photoHint'))}</p>`}
      </div>
    `;

    const footerBtns = [];
    if (ev.isCustomEditable) {
      footerBtns.push(`<button type="button" class="btn btn-danger btn-sm" id="deleteCustomEventBtn">${escapeHtml(t('deleteBtn'))}</button>`);
    }
    if (cycle.phase === 'pre' || cycle.phase === 'post') {
      footerBtns.push(`<button type="button" class="btn btn-secondary btn-sm" id="markCycleDoneBtn">${escapeHtml(t('btnDoneSwitched'))}</button>`);
    }
    footerBtns.push(`<button type="button" class="btn btn-surface btn-sm" id="closeEvModalBtn">${escapeHtml(t('closeBtn'))}</button>`);

    openModal({
      title: name,
      bodyHtml,
      footerHtml: footerBtns.join(''),
      onMount: (root, close) => {
        root.querySelector('#closeEvModalBtn').addEventListener('click', close);

        root.querySelector('#modalPreviewFxBtn').addEventListener('click', () => {
          luckyMode = false;
          userDisabledEffectToday = false;
          FX.applyLogoHat(ev.hat || 'none');
          FX.start(ev.effect || 'sparkles');
          showToast(t('luckyToast', { name }));
        });

        root.querySelector('#evNotifyCheck').addEventListener('change', (e) => {
          state.eventPrefs[ev.id] = { ...(state.eventPrefs[ev.id] || {}), notify: e.target.checked };
          saveState();
          renderDashboard();
        });

        root.querySelector('#evAddPhotoInput').addEventListener('change', async (e) => {
          if (!e.target.files || !e.target.files[0]) return;
          try {
            const src = await resizeImageFile(e.target.files[0], state.photoSize);
            if (!state.eventPhotos[ev.id]) state.eventPhotos[ev.id] = { activeId: null, items: [] };
            const pid = 'ph_' + Date.now();
            state.eventPhotos[ev.id].items.push({ id: pid, src, addedAt: Date.now() });
            state.eventPhotos[ev.id].activeId = pid;
            saveState();
            renderDashboard();
            openEventModal(ev.id);
          } catch (_) {
            showToast(t('importErrorToast'));
          }
        });

        root.querySelectorAll('[data-use-photo]').forEach((b) => {
          b.addEventListener('click', () => {
            if (!state.eventPhotos[ev.id]) return;
            state.eventPhotos[ev.id].activeId = b.getAttribute('data-use-photo');
            saveState();
            renderDashboard();
            openEventModal(ev.id);
          });
        });
        root.querySelectorAll('[data-dl-photo]').forEach((b) => {
          b.addEventListener('click', () => {
            const item = (state.eventPhotos[ev.id]?.items || []).find((x) => x.id === b.getAttribute('data-dl-photo'));
            if (item) downloadImage(item.src, `${ev.id}.webp`);
          });
        });
        root.querySelectorAll('[data-cp-photo]').forEach((b) => {
          b.addEventListener('click', () => {
            const item = (state.eventPhotos[ev.id]?.items || []).find((x) => x.id === b.getAttribute('data-cp-photo'));
            if (item) copyImage(item.src);
          });
        });
        root.querySelectorAll('[data-del-photo]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.getAttribute('data-del-photo');
            const ent = state.eventPhotos[ev.id];
            if (!ent) return;
            ent.items = ent.items.filter((x) => x.id !== id);
            if (ent.activeId === id) ent.activeId = ent.items[0] ? ent.items[0].id : null;
            saveState();
            renderDashboard();
            openEventModal(ev.id);
          });
        });

        const delBtn = root.querySelector('#deleteCustomEventBtn');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            state.customDates = state.customDates.filter((cd) => cd.id !== ev.id);
            saveState();
            close();
            renderDashboard();
          });
        }

        const doneBtn = root.querySelector('#markCycleDoneBtn');
        if (doneBtn) {
          doneBtn.addEventListener('click', () => {
            const cKey = getCycleStatusKey(ev.id, cycle.phase, cycle.cycleYear);
            state.notifications.cycleStatus[cKey] = 'done';
            saveState();
            showToast(t('savedToast'));
            close();
            renderDashboard();
          });
        }
      }
    });
  }

  function openDefaultPhotoModal() {
    const bodyHtml = `
      <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">${escapeHtml(t('restoreTip'))}</p>
      <div class="avatar-upload-box">
        <div class="avatar-preview">${state.defaultPhoto ? `<img src="${state.defaultPhoto}" alt="">` : '<span>☺</span>'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;flex:1;">
          ${state.defaultPhoto ? `<button type="button" class="btn btn-primary btn-sm" id="defDlBtn">${escapeHtml(t('downloadBtn'))}</button>` : ''}
          ${state.defaultPhoto ? `<button type="button" class="btn btn-secondary btn-sm" id="defCpBtn">${escapeHtml(t('copyBtn'))}</button>` : ''}
          <label class="btn btn-surface btn-sm" style="cursor:pointer;">
            ${escapeHtml(t('uploadPhotoBtn'))}
            <input type="file" accept="image/*" id="defUploadInput" hidden>
          </label>
        </div>
      </div>
      ${!state.defaultPhoto ? `<p style="font-size:0.82rem;color:var(--text-muted);margin:0;">${escapeHtml(t('defaultPhotoMissing'))}</p>` : ''}
    `;
    openModal({
      title: t('editProfilePhotoTitle'),
      bodyHtml,
      footerHtml: `<button type="button" class="btn btn-surface btn-sm" id="defClose">${escapeHtml(t('closeBtn'))}</button>`,
      onMount: (root, close) => {
        root.querySelector('#defClose').addEventListener('click', close);
        const dl = root.querySelector('#defDlBtn');
        if (dl) dl.addEventListener('click', () => downloadImage(state.defaultPhoto, 'festprofile-default.webp'));
        const cp = root.querySelector('#defCpBtn');
        if (cp) cp.addEventListener('click', () => copyImage(state.defaultPhoto));
        root.querySelector('#defUploadInput').addEventListener('change', async (e) => {
          if (!e.target.files || !e.target.files[0]) return;
          state.defaultPhoto = await resizeImageFile(e.target.files[0], state.photoSize);
          saveState();
          renderDashboard();
          openDefaultPhotoModal();
        });
      }
    });
  }

  function openCustomDateModal() {
    const fxOpts = ALL_EFFECTS.map((f) => `<option value="${f}">${escapeHtml(t('effect' + f.charAt(0).toUpperCase() + f.slice(1)))}</option>`).join('');
    const hatOpts = ALL_HATS.map((h) => `<option value="${h}">${escapeHtml(t('hat' + h.charAt(0).toUpperCase() + h.slice(1)))}</option>`).join('');
    const bodyHtml = `
      <div>
        <label class="field-label">${escapeHtml(t('customNameLabel'))}</label>
        <input class="input" id="cdName" placeholder="Ex.: Dia do meu pet">
      </div>
      <div class="form-row">
        <div>
          <label class="field-label">${escapeHtml(t('customDayLabel'))}</label>
          <input type="number" min="1" max="31" class="input" id="cdDay" value="15">
        </div>
        <div>
          <label class="field-label">${escapeHtml(t('customMonthLabel'))}</label>
          <input type="number" min="1" max="12" class="input" id="cdMonth" value="8">
        </div>
      </div>
      <div class="form-row">
        <div>
          <label class="field-label">${escapeHtml(t('customDurationLabel'))}</label>
          <input type="number" min="1" max="30" class="input" id="cdDur" value="1">
        </div>
        <div>
          <label class="field-label">${escapeHtml(t('customTimeLabel'))}</label>
          <input type="time" class="input" id="cdTime">
        </div>
      </div>
      <div class="form-row">
        <div>
          <label class="field-label">${escapeHtml(t('customEffectLabel'))}</label>
          <select class="select" id="cdEffect">${fxOpts}</select>
        </div>
        <div>
          <label class="field-label">${escapeHtml(t('customHatLabel'))}</label>
          <select class="select" id="cdHat">${hatOpts}</select>
        </div>
      </div>
    `;
    openModal({
      title: t('customModalTitle'),
      bodyHtml,
      footerHtml: `
        <button type="button" class="btn btn-surface btn-sm" id="cdCancel">${escapeHtml(t('cancelBtn'))}</button>
        <button type="button" class="btn btn-primary btn-sm" id="cdSave">${escapeHtml(t('saveBtn'))}</button>
      `,
      onMount: (root, close) => {
        root.querySelector('#cdCancel').addEventListener('click', close);
        root.querySelector('#cdSave').addEventListener('click', () => {
          const name = (root.querySelector('#cdName').value || '').trim();
          const day = Math.min(31, Math.max(1, Number(root.querySelector('#cdDay').value) || 1));
          const month = Math.min(12, Math.max(1, Number(root.querySelector('#cdMonth').value) || 1));
          const durationDays = Math.min(30, Math.max(1, Number(root.querySelector('#cdDur').value) || 1));
          if (!name) return;
          state.customDates.push({
            id: 'cust_' + Date.now(),
            name,
            day,
            month,
            durationDays,
            preferredTime: root.querySelector('#cdTime').value || '',
            effect: root.querySelector('#cdEffect').value || 'confetti',
            hat: root.querySelector('#cdHat').value || 'party'
          });
          saveState();
          showToast(t('savedToast'));
          close();
          currentTab = 'custom';
          renderDashboard();
        });
      }
    });
  }

  function openSocialsModal() {
    const rows = state.socials.map((s, idx) => `
      <div class="social-input-row">
        <strong>${escapeHtml(s.name)}</strong>
        <input class="input" data-soc-edit="${idx}" value="${escapeHtml(s.handle || '')}" placeholder="${escapeHtml(t('socialHandlePh'))}">
        <button type="button" class="btn btn-ghost btn-sm" data-soc-del="${idx}">×</button>
      </div>
    `).join('');

    const presetBtns = PRESET_SOCIALS
      .filter((p) => !state.socials.some((s) => s.platformId === p.id))
      .map((p) => `<button type="button" class="btn btn-surface btn-sm" data-soc-add="${p.id}">+ ${p.name}</button>`)
      .join('');

    const bodyHtml = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;">${presetBtns}</div>
      <div class="social-inputs-list">${rows || `<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">${escapeHtml(t('noSocialsYet'))}</p>`}</div>
      <div class="form-row">
        <input class="input" id="socNewName" placeholder="${escapeHtml(t('socialNamePh'))}">
        <input class="input" id="socNewHandle" placeholder="${escapeHtml(t('socialHandlePh'))}">
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" id="socAddCustom">+ ${escapeHtml(t('addCustomSocial'))}</button>
        <button type="button" class="btn btn-surface btn-sm" id="socFetchGh">${escapeHtml(t('fetchGhBtn'))}</button>
      </div>
      <p style="font-size:0.75rem;color:var(--text-muted);margin:0;">${escapeHtml(t('socialAutoNote'))}</p>
    `;

    openModal({
      title: t('manageSocialsBtn'),
      bodyHtml,
      footerHtml: `<button type="button" class="btn btn-primary btn-sm" id="socClose">${escapeHtml(t('closeBtn'))}</button>`,
      onMount: (root, close) => {
        root.querySelector('#socClose').addEventListener('click', () => { close(); renderDashboard(); });
        root.querySelectorAll('[data-soc-edit]').forEach((inp) => {
          inp.addEventListener('input', () => {
            const idx = Number(inp.getAttribute('data-soc-edit'));
            if (state.socials[idx]) {
              state.socials[idx].handle = inp.value.trim();
              saveState();
            }
          });
        });
        root.querySelectorAll('[data-soc-del]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.socials.splice(Number(btn.getAttribute('data-soc-del')), 1);
            saveState();
            openSocialsModal();
          });
        });
        root.querySelectorAll('[data-soc-add]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = PRESET_SOCIALS.find((x) => x.id === btn.getAttribute('data-soc-add'));
            if (p) {
              state.socials.push({ id: 'soc_' + Date.now() + Math.random(), platformId: p.id, name: p.name, handle: '' });
              saveState();
              openSocialsModal();
            }
          });
        });
        root.querySelector('#socAddCustom').addEventListener('click', () => {
          const name = (root.querySelector('#socNewName').value || '').trim();
          const handle = (root.querySelector('#socNewHandle').value || '').trim();
          if (!name) return;
          state.socials.push({ id: 'soc_' + Date.now(), platformId: 'custom', name, handle });
          saveState();
          openSocialsModal();
        });
        root.querySelector('#socFetchGh').addEventListener('click', () => {
          const gh = state.socials.find((s) => s.platformId === 'github' && s.handle);
          if (!gh) { showToast('GitHub @?'); return; }
          state.defaultPhoto = getSocialAvatar(gh);
          saveState();
          showToast(t('savedToast'));
        });
      }
    });
  }

  function openPrivacyModal() {
    const accepted = state.termsAcceptedVersion >= TERMS_VERSION;
    const bodyHtml = `
      <div class="privacy-box">
        <p style="margin:0 0 10px;">${escapeHtml(t('privacyBody1'))}</p>
        <p style="margin:0 0 10px;">${escapeHtml(t('privacyBody2'))}</p>
        <p style="margin:0;">${escapeHtml(t('privacyBody3'))}</p>
      </div>
      ${accepted ? `<span class="badge badge-secondary" style="justify-self:start;">✓ ${escapeHtml(t('termsAcceptedLabel'))}</span>` : ''}
    `;
    openModal({
      title: t('privacyTitle'),
      bodyHtml,
      footerHtml: `
        <button type="button" class="btn btn-surface btn-sm" id="privClose">${escapeHtml(t('closeBtn'))}</button>
        <button type="button" class="btn btn-primary btn-sm" id="privAccept">${escapeHtml(t('acceptTermsBtn'))}</button>
      `,
      onMount: (root, close) => {
        root.querySelector('#privClose').addEventListener('click', close);
        root.querySelector('#privAccept').addEventListener('click', () => {
          state.termsAcceptedVersion = TERMS_VERSION;
          saveState();
          showToast(t('termsAcceptedLabel'));
          close();
        });
      }
    });
  }

  function openSettingsModal() {
    const countryOpts = DATA.countriesMeta
      .map((c) => `<option value="${c.code}" ${c.code === state.country ? 'selected' : ''}>${c.flag} ${escapeHtml(c.name[state.lang] || c.name.en)}</option>`)
      .join('');
    const statesList = DATA.statesMeta[state.country] || [];
    const stateOpts = `<option value="">${escapeHtml(t('stateOptional'))}</option>` +
      statesList.map((st) => `<option value="${st.code}" ${st.code === state.stateCode ? 'selected' : ''}>${escapeHtml(st.name)}</option>`).join('');
    const fxOpts = ALL_EFFECTS.map((f) => `<option value="${f}" ${FX.current() === f ? 'selected' : ''}>${escapeHtml(t('effect' + f.charAt(0).toUpperCase() + f.slice(1)))}</option>`).join('');

    const bodyHtml = `
      <div class="settings-section">
        <h4>${escapeHtml(t('settingsGeneral'))}</h4>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('countryLabel'))}</label>
            <select class="select" id="setCountry">${countryOpts}</select>
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('stateLabel'))}</label>
            <select class="select" id="setState" ${statesList.length ? '' : 'disabled'}>${stateOpts}</select>
          </div>
        </div>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('settingsTheme'))}</label>
            <select class="select" id="setTheme">
              <option value="auto" ${state.theme === 'auto' ? 'selected' : ''}>${escapeHtml(t('themeAuto'))}</option>
              <option value="light" ${state.theme === 'light' ? 'selected' : ''}>${escapeHtml(t('themeLight'))}</option>
              <option value="dark" ${state.theme === 'dark' ? 'selected' : ''}>${escapeHtml(t('themeDark'))}</option>
            </select>
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('settingsEffectPreview'))}</label>
            <select class="select" id="setEffectPreview">${fxOpts}</select>
          </div>
        </div>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('birthdayLabel'))} (${escapeHtml(t('dayPlaceholder'))})</label>
            <input type="number" min="1" max="31" class="input" id="setBirthDay" value="${state.birthday.day || ''}">
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('birthdayLabel'))} (${escapeHtml(t('monthPlaceholder'))})</label>
            <input type="number" min="1" max="12" class="input" id="setBirthMonth" value="${state.birthday.month || ''}">
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-surface btn-sm" id="setDefaultPhotoBtn">${escapeHtml(t('editProfilePhotoTitle'))}</button>
          <button type="button" class="btn btn-surface btn-sm" id="setSocialsBtn">${escapeHtml(t('manageSocialsBtn'))}</button>
          <button type="button" class="btn btn-surface btn-sm" id="setPrivacyBtn">${escapeHtml(t('privacyTermsBtn'))}</button>
        </div>
      </div>

      <div class="settings-section">
        <h4>${escapeHtml(t('settingsNotifSection'))}</h4>
        <label class="toggle-row">
          <span>${escapeHtml(t('enableAlertsLabel'))}</span>
          <input type="checkbox" id="setNotifEnabled" ${state.notifications.enabled ? 'checked' : ''}>
        </label>
        <div class="form-row">
          <div>
            <label class="field-label">${escapeHtml(t('windowStartLabel'))}</label>
            <input type="time" class="input" id="setWinStart" value="${state.notifications.windowStart || '09:00'}">
          </div>
          <div>
            <label class="field-label">${escapeHtml(t('windowEndLabel'))}</label>
            <input type="time" class="input" id="setWinEnd" value="${state.notifications.windowEnd || '21:00'}">
          </div>
        </div>
        <select class="select" id="setInterval">
          <option value="daily" ${state.notifications.interval === 'daily' ? 'selected' : ''}>${escapeHtml(t('intDaily'))}</option>
          <option value="twice" ${state.notifications.interval === 'twice' ? 'selected' : ''}>${escapeHtml(t('intTwice'))}</option>
          <option value="every4h" ${state.notifications.interval === 'every4h' ? 'selected' : ''}>${escapeHtml(t('intEvery4h'))}</option>
        </select>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="setReqNotifBtn">${escapeHtml(t('allowNotifBtn'))}</button>
          <button type="button" class="btn btn-surface btn-sm" id="setTestNotifBtn">${escapeHtml(t('testNotifBtn'))}</button>
          <button type="button" class="btn btn-surface btn-sm" id="setTestPostBtn">${escapeHtml(t('testPostNotifBtn'))}</button>
        </div>
      </div>

      <div class="settings-section">
        <h4>${escapeHtml(t('settingsBackupSection'))}</h4>
        <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t('storageUsed', { kb: getStorageUsageKB() }))}</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="expFullBtn">${escapeHtml(t('exportBackupBtn'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="expPhotosBtn">${escapeHtml(t('exportPhotosBtn'))}</button>
          <label class="btn btn-surface btn-sm" style="cursor:pointer;">
            ${escapeHtml(t('importBackupBtn'))}
            <input type="file" accept="application/json" id="impBackupInput" hidden>
          </label>
          <button type="button" class="btn btn-danger btn-sm" id="resetAllBtn">${escapeHtml(t('resetAppBtn'))}</button>
        </div>
      </div>
    `;

    openModal({
      title: t('settingsTitle'),
      bodyHtml,
      footerHtml: `<button type="button" class="btn btn-primary btn-sm" id="setCloseBtn">${escapeHtml(t('closeBtn'))}</button>`,
      onMount: (root, close) => {
        root.querySelector('#setCloseBtn').addEventListener('click', () => { close(); renderViews(); });
        root.querySelector('#setCountry').addEventListener('change', (e) => {
          state.country = e.target.value;
          state.stateCode = '';
          saveState();
          openSettingsModal();
        });
        root.querySelector('#setState').addEventListener('change', (e) => { state.stateCode = e.target.value; saveState(); });
        root.querySelector('#setTheme').addEventListener('change', (e) => { state.theme = e.target.value; saveState(); applyTheme(); });
        root.querySelector('#setEffectPreview').addEventListener('change', (e) => {
          const val = e.target.value;
          luckyMode = val !== 'none';
          userDisabledEffectToday = val === 'none';
          FX.start(val);
        });
        root.querySelector('#setBirthDay').addEventListener('change', (e) => { state.birthday.day = e.target.value ? Number(e.target.value) : null; saveState(); });
        root.querySelector('#setBirthMonth').addEventListener('change', (e) => { state.birthday.month = e.target.value ? Number(e.target.value) : null; saveState(); });
        root.querySelector('#setDefaultPhotoBtn').addEventListener('click', openDefaultPhotoModal);
        root.querySelector('#setSocialsBtn').addEventListener('click', openSocialsModal);
        root.querySelector('#setPrivacyBtn').addEventListener('click', openPrivacyModal);
        root.querySelector('#setNotifEnabled').addEventListener('change', (e) => { state.notifications.enabled = e.target.checked; saveState(); });
        root.querySelector('#setWinStart').addEventListener('change', (e) => { state.notifications.windowStart = e.target.value; saveState(); });
        root.querySelector('#setWinEnd').addEventListener('change', (e) => { state.notifications.windowEnd = e.target.value; saveState(); });
        root.querySelector('#setInterval').addEventListener('change', (e) => { state.notifications.interval = e.target.value; saveState(); });
        root.querySelector('#setReqNotifBtn').addEventListener('click', requestNotificationPermission);
        root.querySelector('#setTestNotifBtn').addEventListener('click', () => {
          NOTIF.sendNotification({ title: t('appName'), body: t('notifPreBody', { d: 15 }), eventId: 'test', phase: 'pre', year: new Date().getFullYear(), lang: state.lang, includeActions: true })
            .then((ok) => showToast(ok ? t('notifAllowed') : t('notifDenied')));
        });
        root.querySelector('#setTestPostBtn').addEventListener('click', () => {
          NOTIF.sendNotification({ title: t('appName'), body: t('notifPostBody', { d: 15 }), eventId: 'test_post', phase: 'post', year: new Date().getFullYear(), lang: state.lang, includeActions: true })
            .then((ok) => showToast(ok ? t('notifAllowed') : t('notifDenied')));
        });

        root.querySelector('#expFullBtn').addEventListener('click', () => exportJsonFile(state, 'festprofile-backup.json'));
        root.querySelector('#expPhotosBtn').addEventListener('click', () => exportJsonFile({ defaultPhoto: state.defaultPhoto, eventPhotos: state.eventPhotos }, 'festprofile-fotos.json'));
        root.querySelector('#impBackupInput').addEventListener('change', (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            try {
              const obj = JSON.parse(String(r.result || '{}'));
              if (obj.eventPhotos) state.eventPhotos = obj.eventPhotos;
              if (obj.defaultPhoto !== undefined) state.defaultPhoto = obj.defaultPhoto;
              if (obj.version && Array.isArray(obj.customDates)) {
                state = { ...defaultState(), ...obj };
              }
              saveState();
              showToast(t('importedToast'));
              close();
              renderViews();
            } catch (_) {
              showToast(t('importErrorToast'));
            }
          };
          r.readAsText(f);
        });
        root.querySelector('#resetAllBtn').addEventListener('click', () => {
          if (!confirm(t('resetConfirm'))) return;
          localStorage.removeItem(STORAGE_KEY);
          state = defaultState();
          delete document.body.dataset.inOnboarding;
          FX.stop();
          FX.applyLogoHat('none');
          close();
          renderViews();
        });
      }
    });
  }

  function exportJsonFile(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function triggerLucky() {
    const pool = getAllVisibleEvents().filter((ev) => ev.effect && ev.effect !== 'none');
    const pick = pool[Math.floor(Math.random() * pool.length)] || DATA.global[0];
    luckyMode = true;
    userDisabledEffectToday = false;
    FX.applyLogoHat(pick.hat || 'party');
    FX.start(pick.effect || 'confetti');
    showToast(t('luckyToast', { name: getEventTitle(pick) }));
    const toggleBtn = document.getElementById('toggleEffectBtn');
    if (toggleBtn) toggleBtn.textContent = t('stopEffectBtn');
  }

  function bindGlobalEvents() {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-lang-btn');
        saveState();
        renderViews();
      });
    });

    const startBtn = document.getElementById('startOnboardingBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (state.onboardingCompleted) {
          delete document.body.dataset.inOnboarding;
        } else {
          obStep = 1;
          document.body.dataset.inOnboarding = '1';
        }
        renderViews();
      });
    }

    const goDashBtn = document.getElementById('goDashboardBtn');
    if (goDashBtn) goDashBtn.addEventListener('click', () => { delete document.body.dataset.inOnboarding; renderViews(); });

    const brandHome = document.getElementById('brandHomeBtn');
    if (brandHome) {
      brandHome.addEventListener('click', () => {
        if (state.onboardingCompleted) {
          delete document.body.dataset.inOnboarding;
          currentTab = 'upcoming';
          renderViews();
        }
      });
    }

    document.querySelectorAll('#tabsBar .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentTab = btn.getAttribute('data-tab');
        renderDashboard();
      });
    });

    const filterInput = document.getElementById('filterInput');
    if (filterInput) {
      filterInput.addEventListener('input', () => {
        currentFilter = filterInput.value;
        renderEventsTab();
      });
    }

    const searchForm = document.getElementById('googleSearchForm');
    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (document.getElementById('googleSearchInput').value || '').trim();
        if (!q) return;
        window.open('https://www.google.com/search?q=' + encodeURIComponent(q), '_blank', 'noopener,noreferrer');
      });
    }

    const addCustomBtn = document.getElementById('addCustomDateBtn');
    if (addCustomBtn) addCustomBtn.addEventListener('click', openCustomDateModal);

    const openSocialsBtn = document.getElementById('openSocialsBtn');
    if (openSocialsBtn) openSocialsBtn.addEventListener('click', openSocialsModal);

    const toggleFxBtn = document.getElementById('toggleEffectBtn');
    if (toggleFxBtn) {
      toggleFxBtn.addEventListener('click', () => {
        if (FX.current() !== 'none') {
          luckyMode = false;
          userDisabledEffectToday = true;
          FX.stop();
          FX.applyLogoHat('none');
          toggleFxBtn.textContent = t('viewEffectBtn');
        } else {
          userDisabledEffectToday = false;
          triggerLucky();
        }
      });
    }

    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    bindClick('settingsTopBtn', openSettingsModal);
    bindClick('mobSettingsBtn', openSettingsModal);
    bindClick('luckyTopBtn', triggerLucky);
    bindClick('mobLuckyBtn', triggerLucky);
    bindClick('privacyFooterBtn', openPrivacyModal);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const b = document.getElementById('installPwaBtn');
      if (b) b.classList.remove('hidden');
    });

    const instBtn = document.getElementById('installPwaBtn');
    if (instBtn) {
      instBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        instBtn.classList.add('hidden');
      });
    }

    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        const msg = event.data;
        if (!msg || msg.type !== 'FEST_NOTIF_ACTION') return;
        const cKey = getCycleStatusKey(msg.eventId, msg.phase, msg.year);
        if (msg.action === 'done') {
          state.notifications.cycleStatus[cKey] = 'done';
          saveState();
          showToast(t('savedToast'));
          renderDashboard();
        } else if (msg.action === 'open' && msg.eventId) {
          if (msg.phase === 'post') openDefaultPhotoModal();
          else openEventModal(msg.eventId);
        }
      });
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    bindGlobalEvents();
    registerServiceWorker();
    detectAdaptiveVibe();
    renderViews();
    handleUrlNotificationParams();
    runNotificationScheduler();
    setInterval(runNotificationScheduler, 15 * 60 * 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
