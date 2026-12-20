// Looks: Studio and Lilac, plus Loud Art and Cartoon in light and dark.
// Style references live in /design:
//   palette-supply-light.md — warm cream canvas, ink text (Studio)
//   loud-art.md             — white gallery wall, black hairlines, serif body,
//                             kaleidoscopic color as the "art" (Loud Art)
//   cartoon-art.md          — square corners, thick black outlines, bold
//                             uppercase type, saturated flat color (Cartoon)
//
// `look` picks the fonts, shapes and icon style (see css/app.css and
// js/icons.js): 'base' for the originals, 'loud' and 'cartoon' for the art styles.
//
// Each palette defines its whole color set:
//   bg, surface, line, edge (border on things you can tap), text, text2,
//   primary/onPrimary (main buttons), link (text links), busy (busy blocks)
//   h1 → "Now" card, Add tab, suggestions, in-progress badges
//   h2 → break blocks, check-in cards
//   h3 → free-time blocks
//   h4 → tips, info cards, segmented controls
// Each h is [fill, ink]: ink is the readable color of that hue on its fill.
// Meaning colors (done, due soon, late) have one light set and one dark set.

const MEANING_LIGHT = {
  done: '#3F593D', doneBg: '#E1EADB', soon: '#7A5312', soonBg: '#F6EAD0', late: '#863A29', lateBg: '#F3E0D9',
};
const MEANING_DARK = {
  done: '#B5D3A8', doneBg: '#25331F', soon: '#F2CC7E', soonBg: '#3A2E14', late: '#F4AE9C', lateBg: '#3F2019',
};

export const PALETTES = [
  // ---------- Art styles (first: they're the default look) ----------
  // Each art look has six bright "art" colors (a1..a6). They fill the Now card,
  // breaks, free time, tips, the active tab, selected choices, badges and the
  // routine bars. Text on them is always black, so they work in light and dark.
  // a1 = Now card · a2 = breaks · a3 = free time / done · a4 = tips / info
  // a5 = wind-down, "due soon" · a6 = extra accent (tabs, choices, routine)

  // Cartoon: flat saturated color with thick black outlines, like a comic panel.
  artLook('cartoon', 'Cartoon', false, {
    bg: '#FFFFFF', surface: '#FFFFFF', line: '#000000', edge: '#000000',
    text: '#000000', text2: '#4A454C', busy: '#E5E5E5',
    primary: '#1E3AFF', onPrimary: '#FFFFFF', link: '#1E3AFF',
  }, ['#E8FF3B', '#FF6FB5', '#2ED47E', '#6EC8FF', '#FF9F1C', '#B58CFF']),
  // Cartoon at night: ink-navy page, cream outlines, candy colors
  // (tangerine, aqua, grape, sky, cherry, sunflower).
  artLook('cartoondark', 'Cartoon', true, {
    bg: '#14121A', surface: '#221F2B', line: '#F4F1E8', edge: '#F4F1E8',
    text: '#F4F1E8', text2: '#C9C3D6', busy: '#2C2836',
    primary: '#FF8A1F', onPrimary: '#000000', link: '#7CC4FF',
  }, ['#FF8A1F', '#26E0D0', '#B98CFF', '#7CC4FF', '#FF5C6C', '#FFD23F']),

  // Loud Art: the app is a gallery wall and the colored cards are the art.
  artLook('loud', 'Loud Art', false, {
    bg: '#FFFFFF', surface: '#FFFFFF', line: '#000000', edge: '#000000',
    text: '#000000', text2: '#4F4F4F', busy: '#F2F2F2',
    primary: '#000000', onPrimary: '#FFFFFF', link: '#000000',
  }, ['#FFE14D', '#FF9BCB', '#86E3BC', '#AFC0FF', '#FFB680', '#D9B8FF']),
  // Loud Art after dark: a black gallery with white hairlines and neon-bright
  // pieces (coral, cyan, lime, violet, magenta, gold).
  artLook('louddark', 'Loud Art', true, {
    bg: '#0E0E10', surface: '#17171A', line: '#E8E8E8', edge: '#FFFFFF',
    text: '#FFFFFF', text2: '#B8B8B8', busy: '#232327',
    primary: '#FFFFFF', onPrimary: '#000000', link: '#FFFFFF',
  }, ['#FF7A59', '#4CD4FF', '#C6F432', '#A98BFF', '#FF6FD8', '#FFC83D']),

  // ---------- Originals (light) ----------
  {
    id: 'studio', name: 'Studio', dark: false, look: 'base',
    bg: '#F2F0E9', surface: '#FFFFFF', line: '#E2DED3', edge: '#141212',
    text: '#141212', text2: '#5C5957', busy: '#E8E6DE',
    primary: '#3051A8', onPrimary: '#FFFFFF', // Cobalt
    h1: ['#DDE5D8', '#3F593D'], h2: ['#EFE3DE', '#863A29'], h3: ['#EFE6D9', '#6E4F33'], h4: ['#E6E5DA', '#4E4E3A'],
  },
  {
    id: 'lilac', name: 'Lilac', dark: false, look: 'base',
    bg: '#F7F5FC', surface: '#FFFFFF', line: '#E4E0F0', edge: '#1C1E20',
    text: '#1C1E20', text2: '#5B5D63', busy: '#ECE9F5',
    primary: '#5B1F76', onPrimary: '#FFFFFF', // Royal Plum
    h1: ['#E2DCF6', '#5B1F76'], h2: ['#F0F4FE', '#2C4A8A'], h3: ['#F1F5C4', '#4F560A'], h4: ['#EEEAF8', '#4A3A6E'],
  },
];

function artLook(id, name, dark, base, art) {
  return {
    id, name, dark, look: id.startsWith('loud') ? 'loud' : 'cartoon', ...base, art,
    h1: [art[0], '#000000'], h2: [art[1], '#000000'], h3: [art[2], '#000000'], h4: [art[3], '#000000'],
  };
}

// Removed palette ids map to the closest one that's left.
const RETIRED = {
  apple: 'studio', appledark: 'louddark', sage: 'studio', clay: 'studio', forest: 'studio',
  aubergine: 'lilac', midnight: 'louddark', pine: 'louddark', coal: 'louddark',
  offwhite: 'studio', sky: 'studio', lavender: 'lilac', graphite: 'louddark',
  sand: 'studio', blush: 'lilac', ink: 'studio',
};

export const paletteById = (id) =>
  PALETTES.find((p) => p.id === (RETIRED[id] || id)) || PALETTES[0];

export function nextPalette(id) {
  const i = PALETTES.indexOf(paletteById(id));
  return PALETTES[(i + 1) % PALETTES.length];
}

export const paletteLabel = (p) => `${p.name} · ${p.dark ? 'Dark' : 'Light'}`;

export function applyPalette(id) {
  const p = paletteById(id);
  const m = p.dark ? MEANING_DARK : MEANING_LIGHT;
  let tag = document.getElementById('palette-vars');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'palette-vars';
    document.head.appendChild(tag);
  }
  tag.textContent = `:root {
    color-scheme: ${p.dark ? 'dark' : 'light'};
    --bg:${p.bg}; --surface:${p.surface}; --line:${p.line}; --edge:${p.edge};
    --text:${p.text}; --text-2:${p.text2}; --busy-bg:${p.busy};
    --accent:${p.primary}; --on-accent:${p.onPrimary}; --link:${p.link || p.primary};
    --h1:${p.h1[0]}; --h1-ink:${p.h1[1]};
    --h2:${p.h2[0]}; --h2-ink:${p.h2[1]};
    --h3:${p.h3[0]}; --h3-ink:${p.h3[1]};
    --h4:${p.h4[0]}; --h4-ink:${p.h4[1]};
    ${(p.art || [p.h1[0], p.h2[0], p.h3[0], p.h4[0], p.h1[0], p.h2[0]]).map((c, i) => `--a${i + 1}:${c};`).join(' ')}
    --done:${m.done}; --done-bg:${m.doneBg};
    --soon:${m.soon}; --soon-bg:${m.soonBg};
    --late:${m.late}; --late-bg:${m.lateBg};
  }`;
  document.documentElement.dataset.theme = p.dark ? 'dark' : 'light';
  document.documentElement.dataset.look = p.look;
  document.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.setAttribute('content', p.bg));
}

// Small color strip used to preview a palette (survey and Me).
export function paletteStrip(id) {
  const p = paletteById(id);
  return p.art ? [p.bg, ...p.art] : [p.bg, p.primary, p.h1[0], p.h2[0], p.h3[0]];
}

// Class colors. Used only as small bars and dots, never behind text, and
// bright enough to read on light or dark.
export const CLASS_COLORS = [
  { id: 'forest', name: 'Forest', hex: '#5E8259' },
  { id: 'cobalt', name: 'Cobalt', hex: '#3F6BD0' },
  { id: 'marigold', name: 'Marigold', hex: '#F89C35' },
  { id: 'rose', name: 'Rose clay', hex: '#ED93AF' },
  { id: 'terracotta', name: 'Terracotta', hex: '#B5543D' },
  { id: 'violet', name: 'Violet', hex: '#8034BF' },
  { id: 'lavender', name: 'Lavender', hex: '#B375F4' },
  { id: 'saffron', name: 'Saffron', hex: '#D8C660' },
];
export const PERSONAL_COLOR = '#A1A0A0';
export const EXTRA_COLOR = '#2BA89A'; // extracurricular time
