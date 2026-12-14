importScripts('i18n.js');

const ALARM = 'pomodoro';

const DEFAULTS = {
  mode: 'focus',          // focus | short | long
  status: 'idle',         // idle | running | paused
  endTime: null,
  remaining: 25 * 60,
  durations: { focus: 25, short: 5, long: 15 },
  rounds: 4,              // jumlah round per sesi (1-8)
  currentRound: 1,
  todayCount: 0,
  todayDate: '',
  sound: 'chime',
  volume: 0.7,
  countUp: false,         // tampilan hitung maju (hanya tampilan, tidak mengubah timer)
  reverse: false,         // reverse pomodoro: istirahat -> kerja
  lang: DEFAULT_LANG
};

async function getState() {
  const s = await chrome.storage.local.get(null);
  return { ...DEFAULTS, ...s, durations: { ...DEFAULTS.durations, ...(s.durations || {}) } };
}

chrome.runtime.onInstalled.addListener(async () => {
  const s = await chrome.storage.local.get(null);
  const { lang, ...defaults } = DEFAULTS; // bahasa baru disimpan saat pengguna memilihnya
  await chrome.storage.local.set({ ...defaults, ...s });
  updateBadge();
});

chrome.runtime.onStartup.addListener(async () => {
  const s = await getState();
  if (s.status === 'running' && s.endTime && s.endTime <= Date.now()) await finish(s);
  else if (s.status === 'running') chrome.alarms.create(ALARM, { when: s.endTime });
  updateBadge();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM) return;
  const s = await getState();
  if (s.status === 'running') await finish(s);
});

const todayStr = () => new Date().toLocaleDateString('en-CA');

async function finish(s) {
  const wasFocus = s.mode === 'focus';
  const sameDay = s.todayDate === todayStr();
  const todayCount = (sameDay ? s.todayCount : 0) + (wasFocus ? 1 : 0);
  const rev = !!s.reverse;
  let round = Math.min(s.currentRound, s.rounds);
  let next;
  let text;

  if (s.mode === 'focus') {
    if (round >= s.rounds) {
      // Fokus terakhir selesai -> istirahat panjang (mode normal maupun reverse)
      next = 'long';
      text = [t(s.lang, 'n.long.title', { n: s.rounds }), t(s.lang, 'n.long.body')];
    } else if (rev) {
      // Reverse: tiap round dimulai dengan istirahat, jadi istirahat berikutnya milik round berikutnya
      next = 'short';
      round += 1;
      text = [t(s.lang, 'n.revbreak.title', { n: round - 1 }), t(s.lang, 'n.revbreak.body', { m: round })];
    } else {
      next = 'short';
      text = [t(s.lang, 'n.short.title', { n: round }), t(s.lang, 'n.short.body')];
    }
  } else if (s.mode === 'short') {
    next = 'focus';
    if (!rev) round += 1; // mode normal: istirahat selesai -> fokus round berikutnya
    text = [t(s.lang, 'n.focus.title'), t(s.lang, 'n.focus.body', { n: round, total: s.rounds })];
  } else {
    // Istirahat panjang selesai: satu sesi penuh tuntas, kembali ke awal sesi
    next = rev ? 'short' : 'focus';
    round = 1;
    text = [t(s.lang, 'n.done.title'), t(s.lang, 'n.done.body')];
  }

  // Fokus -> istirahat dan istirahat pendek -> fokus berjalan otomatis.
  // Setelah istirahat panjang, satu sesi penuh selesai: berhenti dulu di round 1.
  const autoStart = s.mode !== 'long';
  const endTime = autoStart ? Date.now() + s.durations[next] * 60 * 1000 : null;

  await chrome.storage.local.set({
    mode: next,
    status: autoStart ? 'running' : 'idle',
    endTime,
    remaining: s.durations[next] * 60,
    currentRound: round,
    todayCount,
    todayDate: todayStr()
  });
  if (autoStart) await chrome.alarms.create(ALARM, { when: endTime });
  else await chrome.alarms.clear(ALARM);

  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: text[0],
    message: text[1],
    priority: 2
  });
  playSound(s.sound, s.volume);
}

async function playSound(sound, volume) {
  if (!sound || sound === 'none') return;
  try {
    const ctxs = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
    if (!ctxs.length) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['AUDIO_PLAYBACK'],
        justification: 'Memutar suara notifikasi saat timer selesai'
      });
    }
    chrome.runtime.sendMessage({ type: 'play-sound', sound, volume });
  } catch (e) {
    console.error('Gagal memutar suara', e);
  }
}

async function updateBadge() {
  const s = await getState();
  const colors = { focus: '#4DB88A', short: '#F2A93B', long: '#8E7FEA' };
  chrome.action.setBadgeBackgroundColor({ color: colors[s.mode] });
  chrome.action.setBadgeText({ text: s.status === 'running' ? '▶\uFE0E' : s.status === 'paused' ? 'II' : '' });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.status || changes.mode) updateBadge();
});
