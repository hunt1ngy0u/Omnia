// Ikon dari Lucide (https://github.com/lucide-icons/lucide), lisensi ISC. Lihat LUCIDE-LICENSE.txt.
// Setiap bentuk diberi pathLength="1" agar animasi "menggambar garis" (stroke-dashoffset) bisa dipakai.
const ICONS = {
  "arrow-left-right": "<path pathLength=\"1\" d=\"M8 3 4 7l4 4\" /> <path pathLength=\"1\" d=\"M4 7h16\" /> <path pathLength=\"1\" d=\"m16 21 4-4-4-4\" /> <path pathLength=\"1\" d=\"M20 17H4\" />",
  "check": "<path pathLength=\"1\" d=\"M20 6 9 17l-5-5\" />",
  "clock": "<circle pathLength=\"1\" cx=\"12\" cy=\"12\" r=\"10\" /> <path pathLength=\"1\" d=\"M12 6v6l4 2\" />",
  "grip-vertical": "<circle pathLength=\"1\" cx=\"9\" cy=\"12\" r=\"1\" /> <circle pathLength=\"1\" cx=\"9\" cy=\"5\" r=\"1\" /> <circle pathLength=\"1\" cx=\"9\" cy=\"19\" r=\"1\" /> <circle pathLength=\"1\" cx=\"15\" cy=\"12\" r=\"1\" /> <circle pathLength=\"1\" cx=\"15\" cy=\"5\" r=\"1\" /> <circle pathLength=\"1\" cx=\"15\" cy=\"19\" r=\"1\" />",
  "heart": "<path pathLength=\"1\" d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />",
  "languages": "<path pathLength=\"1\" d=\"m5 8 6 6\" /> <path pathLength=\"1\" d=\"m4 14 6-6 2-3\" /> <path pathLength=\"1\" d=\"M2 5h12\" /> <path pathLength=\"1\" d=\"M7 2h1\" /> <path pathLength=\"1\" d=\"m22 22-5-10-5 10\" /> <path pathLength=\"1\" d=\"M14 18h6\" />",
  "list-checks": "<path pathLength=\"1\" d=\"M13 5h8\" /> <path pathLength=\"1\" d=\"M13 12h8\" /> <path pathLength=\"1\" d=\"M13 19h8\" /> <path pathLength=\"1\" d=\"m3 17 2 2 4-4\" /> <path pathLength=\"1\" d=\"m3 7 2 2 4-4\" />",
  "minus": "<path pathLength=\"1\" d=\"M5 12h14\" />",
  "moon": "<path pathLength=\"1\" d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />",
  "pause": "<rect pathLength=\"1\" x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /> <rect pathLength=\"1\" x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />",
  "pencil": "<path pathLength=\"1\" d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path pathLength=\"1\" d=\"m15 5 4 4\" />",
  "play": "<path pathLength=\"1\" d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />",
  "plus": "<path pathLength=\"1\" d=\"M5 12h14\" /> <path pathLength=\"1\" d=\"M12 5v14\" />",
  "rotate-ccw": "<path pathLength=\"1\" d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path pathLength=\"1\" d=\"M3 3v5h5\" />",
  "settings": "<path pathLength=\"1\" d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle pathLength=\"1\" cx=\"12\" cy=\"12\" r=\"3\" />",
  "sun": "<circle pathLength=\"1\" cx=\"12\" cy=\"12\" r=\"4\" /> <path pathLength=\"1\" d=\"M12 2v2\" /> <path pathLength=\"1\" d=\"M12 20v2\" /> <path pathLength=\"1\" d=\"m4.93 4.93 1.41 1.41\" /> <path pathLength=\"1\" d=\"m17.66 17.66 1.41 1.41\" /> <path pathLength=\"1\" d=\"M2 12h2\" /> <path pathLength=\"1\" d=\"M20 12h2\" /> <path pathLength=\"1\" d=\"m6.34 17.66-1.41 1.41\" /> <path pathLength=\"1\" d=\"m19.07 4.93-1.41 1.41\" />",
  "timer": "<line pathLength=\"1\" x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /> <line pathLength=\"1\" x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /> <circle pathLength=\"1\" cx=\"12\" cy=\"14\" r=\"8\" />",
  "volume-2": "<path pathLength=\"1\" d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" /> <path pathLength=\"1\" d=\"M16 9a5 5 0 0 1 0 6\" /> <path pathLength=\"1\" d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" />",
  "x": "<path pathLength=\"1\" d=\"M18 6 6 18\" /> <path pathLength=\"1\" d=\"m6 6 12 12\" />"
};

function iconSvg(name) {
  return `<svg class="lu" data-icon="${name}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
