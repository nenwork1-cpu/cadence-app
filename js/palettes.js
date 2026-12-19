// Six calm palettes. Each changes only the accent and background tint.
// Meaning colors (done, due soon, overdue, break) are the same everywhere,
// so "amber means due soon" holds for every student.
// Light-mode accents all keep white button text at WCAG AA (4.5:1) or better.

export const PALETTES = [
  {
    id: 'sage', name: 'Sage',
    light: { accent: '#3A736E', soft: '#E3EFEC', bg: '#F7F5F0', surface: '#FFFFFF', line: '#E4E1D8' },
    dark: { accent: '#7FC1B8', soft: '#1F3533', bg: '#141A19', surface: '#1E2625', line: '#2C3634' },
  },
  {
    id: 'sky', name: 'Sky',
    light: { accent: '#3A6694', soft: '#E2EBF5', bg: '#F4F6F9', surface: '#FFFFFF', line: '#DFE4EB' },
    dark: { accent: '#8DB4DE', soft: '#1E2C3D', bg: '#13181F', surface: '#1D242E', line: '#2B3440' },
  },
  {
    id: 'sand', name: 'Sand',
    light: { accent: '#8C5530', soft: '#F3E6DB', bg: '#F8F4EE', surface: '#FFFFFF', line: '#E8DFD3' },
    dark: { accent: '#D9A37C', soft: '#3A2A1E', bg: '#1A1613', surface: '#26201B', line: '#362E27' },
  },
  {
    id: 'lavender', name: 'Lavender',
    light: { accent: '#655A9C', soft: '#ECE9F6', bg: '#F6F4F9', surface: '#FFFFFF', line: '#E3DFEC' },
    dark: { accent: '#B3A8E6', soft: '#2A2640', bg: '#17151D', surface: '#22202B', line: '#322F3D' },
  },
  {
    id: 'blush', name: 'Blush',
    light: { accent: '#964A63', soft: '#F5E6EA', bg: '#F9F4F4', surface: '#FFFFFF', line: '#EBDFE1' },
    dark: { accent: '#E4A3B4', soft: '#3B2329', bg: '#1C1517', surface: '#2A2023', line: '#3A2D31' },
  },
  {
    id: 'graphite', name: 'Graphite',
    light: { accent: '#4A5560', soft: '#E7E9EB', bg: '#F5F5F4', surface: '#FFFFFF', line: '#E1E2E1' },
    dark: { accent: '#B8C2CC', soft: '#272B30', bg: '#161718', surface: '#212325', line: '#303336' },
  },
];

export const paletteById = (id) => PALETTES.find((p) => p.id === id) || PALETTES[0];

export function nextPalette(id) {
  const i = PALETTES.findIndex((p) => p.id === id);
  return PALETTES[(i + 1) % PALETTES.length];
}

const vars = (c, onAccent) => `
  --accent:${c.accent}; --accent-soft:${c.soft}; --bg:${c.bg};
  --surface:${c.surface}; --line:${c.line}; --on-accent:${onAccent};`;

export function applyPalette(id) {
  const p = paletteById(id);
  let tag = document.getElementById('palette-vars');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'palette-vars';
    document.head.appendChild(tag);
  }
  tag.textContent = `
    :root { ${vars(p.light, '#FFFFFF')} }
    @media (prefers-color-scheme: dark) { :root { ${vars(p.dark, '#111416')} } }`;
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', dark ? p.dark.bg : p.light.bg);
  });
}

// Eight muted class colors. Used only as small bars and dots, never behind text.
export const CLASS_COLORS = [
  { id: 'slate', name: 'Slate blue', hex: '#5B7FA6' },
  { id: 'sage', name: 'Sage', hex: '#6E9A73' },
  { id: 'clay', name: 'Clay', hex: '#C27D5E' },
  { id: 'plum', name: 'Plum', hex: '#8E6C8A' },
  { id: 'mustard', name: 'Mustard', hex: '#C4A24A' },
  { id: 'teal', name: 'Teal', hex: '#4F9A9A' },
  { id: 'rose', name: 'Rose', hex: '#BE7C8A' },
  { id: 'stone', name: 'Stone', hex: '#8A8F98' },
];
export const PERSONAL_COLOR = '#A3A9B0';
