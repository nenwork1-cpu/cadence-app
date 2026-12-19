// Palettes. Colors come from the two style references in /design:
//   palette-supply-light.md — warm cream canvas, ink text, earthy swatches
//   plum-lime-dark.md       — aubergine/navy canvas, lilac text, one lime spark
// Light palettes: light colors on big surfaces, darker colors on small things
// (buttons, selected chips, badges, bars). Dark palettes flip that.
//
// Each palette defines its whole look:
//   bg, surface, line, edge (1px border on things you can tap), text, text2,
//   primary/onPrimary (main buttons), link (text links), busy (busy blocks)
//   h1 → "Now" card, Add tab, suggestions, in-progress badges
//   h2 → break blocks, check-in cards
//   h3 → free-time blocks
//   h4 → tips, info cards, segmented controls
// Each h is [fill, ink]: ink is the readable color of that hue on its fill.
// The inks also mark Class / Job / Practice / Other in the weekly routine.
// Meaning colors (done, due soon, late) have one light set and one dark set.

const MEANING_LIGHT = {
  done: '#3F593D', doneBg: '#E1EADB', soon: '#7A5312', soonBg: '#F6EAD0', late: '#863A29', lateBg: '#F3E0D9',
};
const MEANING_DARK = {
  done: '#B5D3A8', doneBg: '#25331F', soon: '#F2CC7E', soonBg: '#3A2E14', late: '#F4AE9C', lateBg: '#3F2019',
};

// Light surfaces shared by the cream palettes (Palette Supply).
const CREAM = {
  bg: '#F2F0E9', surface: '#FFFFFF', line: '#E2DED3', edge: '#141212',
  text: '#141212', text2: '#5C5957', busy: '#E8E6DE',
};

export const PALETTES = [
  // ---------- Light ----------
  {
    id: 'studio', name: 'Studio', dark: false, ...CREAM,
    primary: '#3051A8', onPrimary: '#FFFFFF', // Cobalt
    h1: ['#DDE5D8', '#3F593D'], h2: ['#EFE3DE', '#863A29'], h3: ['#EFE6D9', '#6E4F33'], h4: ['#E6E5DA', '#4E4E3A'],
  },
  {
    id: 'sage', name: 'Sage', dark: false, ...CREAM,
    primary: '#3F593D', onPrimary: '#FFFFFF', // Forest Ink
    h1: ['#DDE5D8', '#3F593D'], h2: ['#F5ECC4', '#5E5310'], h3: ['#E8E9D2', '#4F5126'], h4: ['#E6E5DA', '#4E4E3A'],
  },
  {
    id: 'clay', name: 'Clay', dark: false, ...CREAM,
    primary: '#863A29', onPrimary: '#FFFFFF', // Terracotta
    h1: ['#EFE3DE', '#863A29'], h2: ['#F7E2EA', '#8A3352'], h3: ['#FCE6CF', '#7A4410'], h4: ['#E9E2DB', '#5C4B3F'],
  },
  {
    id: 'lilac', name: 'Lilac', dark: false,
    bg: '#F7F5FC', surface: '#FFFFFF', line: '#E4E0F0', edge: '#1C1E20',
    text: '#1C1E20', text2: '#5B5D63', busy: '#ECE9F5',
    primary: '#5B1F76', onPrimary: '#FFFFFF', // Royal Plum
    h1: ['#E2DCF6', '#5B1F76'], h2: ['#F0F4FE', '#2C4A8A'], h3: ['#F1F5C4', '#4F560A'], h4: ['#EEEAF8', '#4A3A6E'],
  },

  // ---------- Dark ----------
  {
    id: 'aubergine', name: 'Aubergine', dark: true,
    bg: '#300C41', surface: '#3D1652', line: '#55306A', edge: '#D0C6F0',
    text: '#FFFFFF', text2: '#D0C6F0', busy: '#2A0B3A',
    primary: '#DEE948', onPrimary: '#0D1D39', link: '#D9C8FB', // Lime Spark, the one bright accent
    h1: ['#5B1F76', '#F0EAFF'], h2: ['#24204F', '#D3DBFA'], h3: ['#46245E', '#E2D5F7'], h4: ['#3A1A4E', '#D0C6F0'],
  },
  {
    id: 'midnight', name: 'Midnight', dark: true,
    bg: '#0D1D39', surface: '#16294A', line: '#26395C', edge: '#B9C6E4',
    text: '#F0F4FE', text2: '#B9C6E4', busy: '#0A1730',
    primary: '#B375F4', onPrimary: '#0D1D39', link: '#CBA5F8', // Lavender Glow
    h1: ['#22396A', '#DCE6FB'], h2: ['#2C2557', '#E2DCF6'], h3: ['#1F3A3A', '#C9E6DC'], h4: ['#1B2F52', '#D3DCF0'],
  },
  {
    id: 'coal', name: 'Coal', dark: true,
    bg: '#141212', surface: '#211E1D', line: '#34302D', edge: '#D7D7C8',
    text: '#F2F0E9', text2: '#BDB8AF', busy: '#0F0E0E',
    primary: '#F89C35', onPrimary: '#141212', link: '#F8B56A', // Marigold
    h1: ['#2E2A24', '#EAD9C0'], h2: ['#3A221C', '#F1C8BB'], h3: ['#28311F', '#D5E2C9'], h4: ['#26241F', '#D7D7C8'],
  },
  {
    id: 'pine', name: 'Pine', dark: true,
    bg: '#1B2619', surface: '#253323', line: '#354532', edge: '#DDE5D8',
    text: '#F2F0E9', text2: '#C3CCB9', busy: '#151E14',
    primary: '#DEE948', onPrimary: '#1D1F04', link: '#E4EE7A', // Lime Spark
    h1: ['#34482F', '#E1EBD9'], h2: ['#3F3522', '#F0DCAF'], h3: ['#42302A', '#EFC9B9'], h4: ['#2C3A2A', '#D7D7C8'],
  },
];

// Older palette ids map to the closest current one.
const RETIRED = {
  offwhite: 'studio', sky: 'studio', lavender: 'lilac', graphite: 'coal',
  sand: 'clay', blush: 'clay', ink: 'studio', forest: 'sage',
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
    --done:${m.done}; --done-bg:${m.doneBg};
    --soon:${m.soon}; --soon-bg:${m.soonBg};
    --late:${m.late}; --late-bg:${m.lateBg};
  }`;
  document.documentElement.dataset.theme = p.dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.setAttribute('content', p.bg));
}

// Small color strip used to preview a palette (survey and Me).
export function paletteStrip(id) {
  const p = paletteById(id);
  return [p.bg, p.primary, p.h1[0], p.h2[0], p.h3[0]];
}

// Class colors, from the style references' swatches. Used only as small bars
// and dots, never behind text, and bright enough to read on light or dark.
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
