const $ = (id) => document.getElementById(id);
const app = $('app');
const CIRC = 2 * Math.PI * 82;

const DEFAULTS = {
  mode: 'focus', status: 'idle', endTime: null, remaining: 25 * 60,
  durations: { focus: 25, short: 5, long: 15 },
  rounds: 4, currentRound: 1, todayCount: 0, todayDate: '', sound: 'chime', volume: 0.7, lang: DEFAULT_LANG, tasks: [], tab: 'timer',
  countUp: false, reverse: false
};
const MAX_ROUNDS = 8;

const tt = (key, vars) => t(S.lang, key, vars);

let S = { ...DEFAULTS };
let theme = 'light';

async function patch(obj) {
  Object.assign(S, obj);
  await chrome.storage.local.set(obj);
  render();
}

const total = () => S.durations[S.mode] * 60;

function secondsLeft() {
  if (S.status === 'running' && S.endTime) return Math.max(0, Math.ceil((S.endTime - Date.now()) / 1000));
  return S.remaining;
}

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ---------- Ikon (Lucide) ---------- */
function drawOnce(svg, cls = 'draw') {
  if (!svg) return;
  svg.classList.remove(cls);
  void svg.getBoundingClientRect();
  svg.classList.add(cls);
  setTimeout(() => svg.classList.remove(cls), 700);
}

function setIcon(el, name, animate = false) {
  if (el.dataset.icon === name && el.firstElementChild) return;
  el.dataset.icon = name;
  el.innerHTML = iconSvg(name);
  if (animate) drawOnce(el.firstElementChild);
}

function mountIcons() {
  document.querySelectorAll('.lu-wrap[data-icon]').forEach((el) => { el.innerHTML = iconSvg(el.dataset.icon); });
}

/* ---------- Pulse ring ---------- */
let pulseOn = false;
let prevMode = null;

function popRing() {
  const wrap = $('ringWrap');
  wrap.classList.remove('pop');
  void wrap.offsetWidth; // paksa reflow agar animasi bisa diulang
  wrap.classList.add('pop');
  setTimeout(() => wrap.classList.remove('pop'), 800);
}

// Busur progres bergerak kembali ke posisi awal (reset atau pergantian fase), bukan melompat/menghilang.
let rewindTimer = null;
function rewindRing() {
  const bar = $('ringBar');
  bar.classList.add('rewind');
  clearTimeout(rewindTimer);
  rewindTimer = setTimeout(() => bar.classList.remove('rewind'), 1300);
}

// Mulai berdenyut terus-menerus. Jika sudah berdenyut (mis. fase berganti), ulangi dari awal.
function startPulse(pop) {
  const pulse = $('pulse');
  [...pulse.children].forEach((r) => r.classList.remove('idle'));
  if (pulse.classList.contains('on')) {
    pulse.classList.remove('on');
    void pulse.offsetWidth;
  }
  pulse.classList.add('on');
  pulseOn = true;
  if (pop) popRing();
}

// Berhenti dengan halus: setiap cincin menyelesaikan satu siklus (memudar sendiri) lalu berhenti.
// Cincin yang belum sempat muncul langsung dihentikan.
function stopPulse() {
  pulseOn = false;
  [...$('pulse').children].forEach((r) => {
    const anim = r.getAnimations ? r.getAnimations()[0] : null;
    const delay = anim ? anim.effect.getTiming().delay : 0;
    if (!anim || (anim.currentTime ?? 0) < delay) r.classList.add('idle');
  });
}

// Di batas siklus cincin sedang tidak terlihat, jadi aman dimatikan tanpa patah.
$('pulse').addEventListener('animationiteration', (e) => {
  if (!pulseOn) e.target.classList.add('idle');
});

/* ---------- Aksi timer ---------- */
async function start() {
  const endTime = Date.now() + S.remaining * 1000;
  await chrome.alarms.create('pomodoro', { when: endTime });
  await patch({ status: 'running', endTime });
}

async function pause() {
  const remaining = Math.max(1, secondsLeft());
  await chrome.alarms.clear('pomodoro');
  await patch({ status: 'paused', endTime: null, remaining });
}

// Awal sesi: fokus round 1 (normal) atau istirahat round 1 (reverse)
const sessionStart = () => (S.reverse ? 'short' : 'focus');

// Reset pertama: mengembalikan timer ke durasi penuh.
// Jika timer sudah penuh dan belum di awal sesi, reset kembali ke awal sesi (round 1).
async function reset() {
  await chrome.alarms.clear('pomodoro');
  const atFull = S.status === 'idle' && S.remaining === total();
  const first = sessionStart();
  if (atFull && (S.mode !== first || S.currentRound !== 1)) {
    await patch({ mode: first, currentRound: 1, status: 'idle', endTime: null, remaining: S.durations[first] * 60 });
  } else {
    await patch({ status: 'idle', endTime: null, remaining: total() });
  }
}

// Hitung maju / hitung mundur hanya mengubah tampilan (sakelar di Pengaturan), timer tetap berjalan sama.
async function toggleCount() {
  await patch({ countUp: !S.countUp });
}

// Reverse Pomodoro: istirahat -> kerja. Hanya saat timer berhenti; sesi dimulai ulang dari awal.
async function toggleReverse() {
  if (S.status !== 'idle') return;
  const reverse = !S.reverse;
  const mode = reverse ? 'short' : 'focus';
  await chrome.alarms.clear('pomodoro');
  await patch({ reverse, mode, currentRound: 1, status: 'idle', endTime: null, remaining: S.durations[mode] * 60 });
}

async function changeRounds(delta) {
  if (S.status !== 'idle') return;
  const rounds = Math.min(MAX_ROUNDS, Math.max(1, S.rounds + delta));
  if (rounds === S.rounds) return;
  await patch({ rounds, currentRound: Math.min(S.currentRound, rounds) });
}

/* ---------- Bahasa ---------- */
let iconsReady = false;
let renderedTab = null;
let renderedLang = null;
let roundHtmlCache = '';

function applyStatic() {
  document.documentElement.lang = S.lang === 'zh' ? 'zh-CN' : S.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tt(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', tt(el.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => el.setAttribute('placeholder', tt(el.dataset.i18nPlaceholder)));
  $('soundList').innerHTML = Sounds.LIST.map((x) => `<button role="radio" data-sound="${x.id}">${tt('sound.' + x.id)}</button>`).join('');
  $('langList').innerHTML = LANGS.map((l) => `<button role="radio" data-lang="${l.id}"><span class="flag">${l.flag}</span><span>${l.label}</span></button>`).join('');
  roundHtmlCache = '';
  renderedLang = S.lang;
  renderTasks();
}

/* ---------- Render ---------- */
function render() {
  if (renderedLang !== S.lang) applyStatic();

  // Tab aktif (Timer / Tugas)
  const tab = S.tab === 'tasks' ? 'tasks' : 'timer';
  app.dataset.tab = tab;
  if (renderedTab !== tab) {
    $('viewTimer').hidden = tab !== 'timer';
    $('viewTasks').hidden = tab !== 'tasks';
    document.querySelectorAll('.tabbar button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    if (renderedTab !== null) drawOnce(document.querySelector(`.tabbar button[data-tab="${tab}"] .lu`));
    renderedTab = tab;
  }
  updateTaskMeta();
  const left = secondsLeft();
  const status = S.status;

  // Pulse ring berdenyut selama timer berjalan; berhenti saat dijeda atau berhenti.
  // "Membal" hanya saat pengguna menekan mulai/lanjutkan atau fase berganti, bukan saat popup baru dibuka.
  const running = status === 'running';
  if (iconsReady && prevMode !== null && S.mode !== prevMode) rewindRing();
  if (running && !pulseOn) startPulse(iconsReady);
  else if (running && iconsReady && S.mode !== prevMode) startPulse(true);
  else if (!running && pulseOn) stopPulse();
  prevMode = S.mode;

  app.dataset.mode = S.mode;
  app.dataset.running = String(status === 'running');
  app.dataset.mood = status === 'paused' ? 'sleep'
    : status === 'running' ? (S.mode === 'focus' ? 'focus' : 'happy') : 'open';

  document.documentElement.dataset.theme = theme;
  document.body.dataset.mode = S.mode;
  document.documentElement.dataset.mode = S.mode;

  const shown = S.countUp ? Math.max(0, total() - left) : left;
  $('time').textContent = fmt(shown);
  $('time').classList.toggle('wide', shown >= 100 * 60);
  document.title = `${fmt(shown)} - Omnia`;
  $('label').textContent = tt('mode.' + S.mode);
  $('bubble').textContent = tt(`msg.${S.mode}.${status}`);

  const progress = Math.min(1, Math.max(0, 1 - left / total()));
  // Hitung mundur: cincin mengosong. Hitung maju: cincin terisi.
  $('ringBar').style.strokeDashoffset = String(CIRC * (S.countUp ? 1 - progress : progress));
  $('ringBar').style.opacity = S.countUp && progress <= 0 ? '0' : '1';

  $('mainLabel').textContent = tt(status === 'running' ? 'btn.pause' : status === 'paused' ? 'btn.resume' : 'btn.start');
  setIcon($('mainIcon'), status === 'running' ? 'pause' : 'play', iconsReady);

  // Reverse (tombol header + sakelar) dan hitung maju (sakelar di pengaturan)
  const locked = status !== 'idle';
  const revTip = tt(locked ? 'tip.reverseLocked' : S.reverse ? 'tip.reverseOn' : 'tip.reverseOff');
  $('reverseBtn').setAttribute('aria-pressed', String(S.reverse));
  $('reverseBtn').setAttribute('aria-label', revTip);
  $('reverseBtn').title = revTip;
  $('reverseBtn').disabled = locked;
  $('optCount').setAttribute('aria-checked', String(S.countUp));
  $('optReverse').setAttribute('aria-checked', String(S.reverse));
  $('optReverse').disabled = locked;
  $('optReverse').title = locked ? tt('tip.reverseLocked') : '';


  const roundHtml = tt('round', { n: Math.min(S.currentRound, S.rounds) });
  if (roundHtml !== roundHtmlCache) { $('roundText').innerHTML = roundHtml; roundHtmlCache = roundHtml; }
  $('roundTotal').textContent = S.rounds;
  $('roundMinus').disabled = status !== 'idle' || S.rounds <= 1;
  $('roundPlus').disabled = status !== 'idle' || S.rounds >= MAX_ROUNDS;


  // Settings
  $('dFocus').value !== String(S.durations.focus) && document.activeElement !== $('dFocus') && ($('dFocus').value = S.durations.focus);
  $('dShort').value !== String(S.durations.short) && document.activeElement !== $('dShort') && ($('dShort').value = S.durations.short);
  $('dLong').value !== String(S.durations.long) && document.activeElement !== $('dLong') && ($('dLong').value = S.durations.long);
  document.querySelectorAll('#soundList button').forEach((b) =>
    b.setAttribute('aria-checked', String(b.dataset.sound === S.sound)));
  document.querySelectorAll('#langList button').forEach((b) =>
    b.setAttribute('aria-checked', String(b.dataset.lang === S.lang)));
  if (document.activeElement !== $('volume')) $('volume').value = S.volume;
}

/* ---------- Tugas ---------- */
const MAX_TASKS = 50;
let renderedKey = '';            // isi daftar tugas yang sedang tampil di DOM
const pending = new Map();       // tugas yang sedang dianimasikan selesai: id -> { task, index, timer }

const tasksKey = (list) => JSON.stringify(list.map((t) => [t.id, t.title]));
const newId = () => (self.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const taskEls = () => [...$('taskList').children];
const liveEls = () => taskEls().filter((el) => !el.classList.contains('leaving'));

async function saveTasks(list) {
  S.tasks = list;
  renderedKey = tasksKey(list);   // DOM sudah mutakhir, jangan dibangun ulang oleh onChanged
  await chrome.storage.local.set({ tasks: list });
  updateTaskMeta();
}

function setTaskLabels(li, title) {
  const editing = li.classList.contains('editing');
  li.querySelector('.task-check').setAttribute('aria-label', tt('tasks.complete', { t: title }));
  const edit = li.querySelector('.task-edit');
  edit.setAttribute('aria-label', tt(editing ? 'tasks.save' : 'tasks.edit', { t: title }));
  edit.title = edit.getAttribute('aria-label');
  const grip = li.querySelector('.task-grip');
  grip.setAttribute('aria-label', tt('tasks.drag', { t: title }));
  grip.title = grip.getAttribute('aria-label');
}

function createTaskEl(task) {
  const li = document.createElement('li');
  li.className = 'task';
  li.dataset.id = task.id;
  li.innerHTML = `
    <button class="task-check" type="button">${iconSvg('check')}</button>
    <div class="task-title"><span class="t"></span></div>
    <button class="task-btn task-edit" type="button"><span class="lu-wrap" data-icon="pencil">${iconSvg('pencil')}</span></button>
    <button class="task-btn task-grip" type="button"><span class="lu-wrap">${iconSvg('grip-vertical')}</span></button>`;
  li.querySelector('.t').textContent = task.title;
  setTaskLabels(li, task.title);
  return li;
}

function renderTasks() {
  const list = $('taskList');
  const scroll = list.scrollTop;
  list.replaceChildren(...S.tasks.map(createTaskEl));
  list.scrollTop = scroll;
  renderedKey = tasksKey(S.tasks);
  updateTaskMeta();
}

let metaKey = '';
function updateTaskMeta() {
  const n = S.tasks.length;
  const full = n >= MAX_TASKS;
  const key = [S.lang, n, full, taskEls().length].join('|');
  if (key === metaKey) return;
  metaKey = key;
  $('taskCount').textContent = n ? tt('tasks.left', { n }) : '';
  $('taskEmpty').hidden = taskEls().length > 0;
  $('taskAddBtn').disabled = full;
  $('taskAddBtn').title = full ? tt('tasks.full', { n: MAX_TASKS }) : '';
}

async function addTask() {
  const input = $('taskInput');
  const title = input.value.trim().slice(0, 100);
  if (!title) {
    const row = $('taskAdd');
    row.classList.remove('shake');
    void row.offsetWidth;
    row.classList.add('shake');
    input.focus();
    return;
  }
  if (S.tasks.length >= MAX_TASKS) return;
  const task = { id: newId(), title };
  const li = createTaskEl(task);
  li.classList.add('entering');
  li.addEventListener('animationend', () => li.classList.remove('entering'), { once: true });
  $('taskList').append(li);
  input.value = '';
  li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  await saveTasks([...S.tasks, task]);
}

/* -- selesai: lingkaran terisi, centang tergambar, coretan berjalan, lalu tugas hilang -- */
function completeTask(li) {
  const id = li.dataset.id;
  if (li.classList.contains('leaving') || li.classList.contains('editing')) return;
  if (pending.has(id)) { cancelComplete(li); return; }
  const index = S.tasks.findIndex((t) => t.id === id);
  if (index < 0) return;
  li.classList.add('done');
  const timer = setTimeout(() => leaveTask(li, id), 1000);
  pending.set(id, { task: S.tasks[index], index, timer });
  saveTasks(S.tasks.filter((t) => t.id !== id));    // langsung tersimpan, jadi aman jika popup ditutup
}

function cancelComplete(li) {                       // ketuk lagi sebelum hilang = batal
  const id = li.dataset.id;
  const p = pending.get(id);
  clearTimeout(p.timer);
  pending.delete(id);
  li.classList.remove('done');
  const list = [...S.tasks];
  list.splice(Math.min(p.index, list.length), 0, p.task);
  saveTasks(list);
}

function leaveTask(li, id) {
  pending.delete(id);
  li.style.height = li.offsetHeight + 'px';
  void li.offsetHeight;
  li.classList.add('leaving');
  setTimeout(() => { li.remove(); updateTaskMeta(); }, 420);
}

/* -- ubah judul -- */
function startEdit(li) {
  if (li.classList.contains('editing') || li.classList.contains('done')) return;
  const id = li.dataset.id;
  const task = S.tasks.find((t) => t.id === id);
  if (!task) return;
  li.classList.add('editing');
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 100;
  input.value = task.title;
  input.setAttribute('aria-label', tt('tasks.editInput'));
  li.querySelector('.task-title').replaceChildren(input);
  setIcon(li.querySelector('.task-edit .lu-wrap'), 'check', true);
  setTaskLabels(li, task.title);
  input.focus();
  input.select();
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finishEdit(li, true); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishEdit(li, false); }
  });
  input.addEventListener('blur', () => finishEdit(li, true));
}

function finishEdit(li, save) {
  if (!li.classList.contains('editing')) return;
  const id = li.dataset.id;
  const task = S.tasks.find((t) => t.id === id);
  const input = li.querySelector('.task-title input');
  const next = input ? input.value.trim().slice(0, 100) : '';
  li.classList.remove('editing');
  const title = save && next && task ? next : task ? task.title : '';
  const span = document.createElement('span');
  span.className = 't';
  span.textContent = title;
  li.querySelector('.task-title').replaceChildren(span);
  setIcon(li.querySelector('.task-edit .lu-wrap'), 'pencil', true);
  setTaskLabels(li, title);
  if (task && title !== task.title) saveTasks(S.tasks.map((t) => (t.id === id ? { ...t, title } : t)));
}

/* -- urutan: seret pegangan, atau tombol panah saat pegangan difokuskan -- */
function flipMove(mutate, skip) {
  const items = taskEls().filter((el) => el !== skip);
  const before = new Map(items.map((el) => [el, el.getBoundingClientRect().top]));
  mutate();
  items.forEach((el) => {
    const d = before.get(el) - el.getBoundingClientRect().top;
    if (d && el.animate) el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.3,1)' });
  });
}

function persistOrder() {
  const byId = new Map(S.tasks.map((t) => [t.id, t]));
  const ordered = liveEls().map((el) => byId.get(el.dataset.id)).filter(Boolean);
  if (ordered.length === S.tasks.length && tasksKey(ordered) !== tasksKey(S.tasks)) saveTasks(ordered);
}

function moveByKey(li, dir) {
  const list = $('taskList');
  const sibling = dir < 0 ? li.previousElementSibling : li.nextElementSibling;
  if (!sibling) return;
  flipMove(() => list.insertBefore(li, dir < 0 ? sibling : sibling.nextSibling), null);
  li.querySelector('.task-grip').focus();
  li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  persistOrder();
}

function startDrag(e, li, grip) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  const list = $('taskList');
  // Dengarkan di document (bukan lewat pointer capture): memindahkan elemen di DOM melepas capture.
  li.classList.add('dragging');
  list.classList.add('sorting');
  let startY = e.clientY;
  const startScroll = list.scrollTop;
  let lastY = e.clientY;

  const place = () => {
    const offset = lastY - startY + (list.scrollTop - startScroll);
    li.style.transform = `translateY(${offset}px) scale(1.03)`;
    const rect = li.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    for (const other of liveEls()) {
      if (other === li) continue;
      const r = other.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const otherIsAfter = !!(li.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
      if ((otherIsAfter && center > mid) || (!otherIsAfter && center < mid)) {
        const oldTop = li.offsetTop;
        flipMove(() => list.insertBefore(li, otherIsAfter ? other.nextSibling : other), li);
        startY += li.offsetTop - oldTop;               // jaga agar tugas tetap di bawah pointer
        li.style.transform = `translateY(${lastY - startY + (list.scrollTop - startScroll)}px) scale(1.03)`;
        break;
      }
    }
  };

  const onMove = (ev) => {
    lastY = ev.clientY;
    const lr = list.getBoundingClientRect();
    if (lastY < lr.top + 28) list.scrollTop -= 8;
    else if (lastY > lr.bottom - 28) list.scrollTop += 8;
    place();
  };
  const onUp = () => {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
    list.classList.remove('sorting');
    li.style.transition = 'transform .2s cubic-bezier(.2,.8,.3,1)';
    li.style.transform = '';
    setTimeout(() => { li.classList.remove('dragging'); li.style.transition = ''; }, 220);
    persistOrder();
  };
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onUp);
}

/* ---------- Event ---------- */
$('mainBtn').addEventListener('click', () => (S.status === 'running' ? pause() : start()));
$('resetBtn').addEventListener('click', () => { drawOnce($('resetBtn').querySelector('.lu'), 'spin'); rewindRing(); reset(); });
$('reverseBtn').addEventListener('click', () => { drawOnce($('reverseBtn').querySelector('.lu')); toggleReverse(); });
$('optCount').addEventListener('click', toggleCount);
$('optReverse').addEventListener('click', toggleReverse);
$('roundMinus').addEventListener('click', () => changeRounds(-1));
$('roundPlus').addEventListener('click', () => changeRounds(1));

$('themeBtn').addEventListener('click', async () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  await chrome.storage.local.set({ theme });
  render();
  drawOnce(document.querySelector(theme === 'dark' ? '.i-sun .lu' : '.i-moon .lu'));
});

$('settingsBtn').addEventListener('click', () => {
  $('settings').hidden = false;
  $('settings').querySelectorAll('h3 .lu, .settings-head .lu, .kofi-btn .lu').forEach((svg) => drawOnce(svg));
});
$('closeSettings').addEventListener('click', () => { $('settings').hidden = true; });

[['dFocus', 'focus', 180], ['dShort', 'short', 60], ['dLong', 'long', 120]].forEach(([id, key, max]) => {
  $(id).addEventListener('change', async () => {
    const val = Math.min(max, Math.max(1, parseInt($(id).value, 10) || DEFAULTS.durations[key]));
    $(id).value = val;
    const durations = { ...S.durations, [key]: val };
    const extra = S.status === 'idle' && S.mode === key ? { remaining: val * 60 } : {};
    await patch({ durations, ...extra });
  });
});

$('soundList').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  patch({ sound: btn.dataset.sound });
  Sounds.play(btn.dataset.sound, S.volume);
});

$('langList').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn) patch({ lang: btn.dataset.lang });
});

$('volume').addEventListener('input', () => { S.volume = parseFloat($('volume').value); });
$('volume').addEventListener('change', () => {
  patch({ volume: parseFloat($('volume').value) });
  Sounds.play(S.sound, S.volume);
});


/* tab */
document.querySelectorAll('.tabbar button').forEach((b) => b.addEventListener('click', () => { if (S.tab !== b.dataset.tab) patch({ tab: b.dataset.tab }); }));

/* tugas */
$('taskAddBtn').addEventListener('click', addTask);
$('taskInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTask(); } });
$('taskList').addEventListener('click', (e) => {
  const li = e.target.closest('.task');
  if (!li) return;
  if (e.target.closest('.task-check')) completeTask(li);
  else if (e.target.closest('.task-edit')) (li.classList.contains('editing') ? finishEdit(li, true) : startEdit(li));
});
$('taskList').addEventListener('dblclick', (e) => { const li = e.target.closest('.task'); if (li && e.target.closest('.t')) startEdit(li); });
$('taskList').addEventListener('mousedown', (e) => { if (e.target.closest('.task-edit')) e.preventDefault(); });   // jangan memicu blur sebelum klik
$('taskList').addEventListener('pointerdown', (e) => { const grip = e.target.closest('.task-grip'); if (grip) startDrag(e, grip.closest('.task'), grip); });
$('taskList').addEventListener('keydown', (e) => {
  const grip = e.target.closest('.task-grip');
  if (grip && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); moveByKey(grip.closest('.task'), e.key === 'ArrowUp' ? -1 : 1); }
});

chrome.storage.onChanged.addListener((changes) => {
  for (const [k, { newValue }] of Object.entries(changes)) {
    if (k === 'theme') theme = newValue;
    else S[k] = newValue;
  }
  if (changes.tasks && tasksKey(S.tasks) !== renderedKey) renderTasks();   // perubahan dari luar popup ini
  render();
});

/* ---------- Init ---------- */
(async function init() {
  const stored = await chrome.storage.local.get(null);
  S = { ...DEFAULTS, ...stored, durations: { ...DEFAULTS.durations, ...(stored.durations || {}) } };
  theme = stored.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  mountIcons();
  render();
  iconsReady = true;
  setInterval(render, 250);
})();
