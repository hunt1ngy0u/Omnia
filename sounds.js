// Suara notifikasi disintesis dengan Web Audio API, jadi tidak perlu file audio.
const Sounds = (() => {
  const LIST = [
    { id: 'chime', label: 'Lonceng kristal' },
    { id: 'bell', label: 'Lonceng' },
    { id: 'bird', label: 'Kicau burung' },
    { id: 'marimba', label: 'Marimba' },
    { id: 'drop', label: 'Tetesan' },
    { id: 'digital', label: 'Digital' },
    { id: 'none', label: 'Senyap' }
  ];

  const note = (freq, start, dur, o = {}) => ({ freq, start, dur, ...o });

  const PATTERNS = {
    chime: [note(880, 0, 1.3), note(1318.5, 0.18, 1.4), note(1760, 0.36, 1.8, { gain: 0.3 })],
    bell: [
      note(659, 0, 2.2, { gain: 0.5 }), note(1318, 0, 1.6, { gain: 0.2 }),
      note(1822, 0, 1.0, { gain: 0.12 }), note(659, 0.9, 2.2, { gain: 0.4 }),
      note(1318, 0.9, 1.4, { gain: 0.15 })
    ],
    bird: [
      note(2200, 0, 0.14, { slideTo: 3400, gain: 0.3 }), note(2600, 0.18, 0.12, { slideTo: 3600, gain: 0.3 }),
      note(2400, 0.36, 0.2, { slideTo: 3000, gain: 0.3 }), note(2200, 0.9, 0.14, { slideTo: 3400, gain: 0.3 }),
      note(2800, 1.08, 0.2, { slideTo: 3700, gain: 0.3 })
    ],
    marimba: [523.25, 659.25, 783.99, 1046.5].map((f, i) =>
      note(f, i * 0.16, 0.5, { type: 'triangle', gain: 0.55 })),
    drop: [note(900, 0, 0.28, { slideTo: 300, gain: 0.6 }), note(900, 0.5, 0.28, { slideTo: 300, gain: 0.45 })],
    digital: [0, 0.22, 0.44].map(t => note(988, t, 0.14, { type: 'square', gain: 0.16 }))
  };

  function play(name, volume = 0.7) {
    const pattern = PATTERNS[name];
    if (!pattern) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const master = ctx.createGain();
    master.gain.value = Math.max(0, Math.min(1, volume));
    master.connect(ctx.destination);
    let end = 0;
    for (const n of pattern) {
      const t0 = ctx.currentTime + n.start;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = n.type || 'sine';
      osc.frequency.setValueAtTime(n.freq, t0);
      if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, t0 + n.dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(n.gain || 0.5, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + n.dur + 0.05);
      end = Math.max(end, n.start + n.dur);
    }
    setTimeout(() => ctx.close(), (end + 0.5) * 1000);
  }

  return { LIST, play };
})();
