// Study methods and the research behind them. Mirrors RESEARCH.md.

export const METHODS = {
  sprints: {
    id: 'sprints',
    name: 'Focus Sprints',
    pattern: '25 min focus · 5 min break · 15 min break after 4',
    tagline: 'Short bursts with frequent resets. Good for getting started or low-energy days.',
    order: 'Most urgent work first.',
    work: 25, brk: 5, longBrk: 15, longEvery: 4,
    ordering: 'urgent',
    evidence: 'mixed',
  },
  deep: {
    id: 'deep',
    name: 'Deep Blocks',
    pattern: '50 min focus · 10 min break',
    tagline: 'Longer stretches with your hardest work at your best time of day.',
    order: 'Hardest work first, timed to when you are sharpest.',
    work: 50, brk: 10, longBrk: 0, longEvery: 0,
    ordering: 'hardest',
    evidence: 'moderate',
  },
  balanced: {
    id: 'balanced',
    name: 'Balanced',
    pattern: '40 min focus · 10 min break',
    tagline: 'Starts with your hardest task, then alternates lighter and heavier work.',
    order: 'Hardest first, then light and heavy take turns.',
    work: 40, brk: 10, longBrk: 0, longEvery: 0,
    ordering: 'alternate',
    evidence: 'moderate',
  },
};

export const EVIDENCE = {
  strong: { label: 'Strong evidence', cls: 'ev-strong' },
  moderate: { label: 'Moderate evidence', cls: 'ev-moderate' },
  mixed: { label: 'Popular, mixed evidence', cls: 'ev-mixed' },
  weak: { label: 'Weak evidence', cls: 'ev-mixed' },
};

export function suggestedMethod(breakStyle) {
  if (breakStyle === 'short') return 'sprints';
  if (breakStyle === 'long') return 'deep';
  return 'balanced';
}

// Sections shown on the in-app "The science" page.
export const SCIENCE = [
  {
    heading: 'Study methods',
    intro: 'No study has found one perfect work-to-break ratio. These three are research-informed starting points. Try each for a few days and keep what works for you.',
    items: [
      {
        title: 'Focus Sprints (25 / 5)',
        evidence: 'mixed',
        text: 'Students given fixed breaks reported less fatigue and better focus than students who chose their own breaks, and they finished just as much. But studies are small, and one 2025 study found the opposite for fatigue.',
        sources: [
          ['Biwer et al., 2023', 'https://pubmed.ncbi.nlm.nih.gov/36859717/'],
          ['BMC Med. Education, 2025', 'https://link.springer.com/article/10.1186/s12909-025-08001-0'],
          ['Behavioral Sciences, 2025', 'https://www.mdpi.com/2076-328X/15/7/861'],
        ],
      },
      {
        title: 'Deep Blocks (50 / 10, hardest first)',
        evidence: 'moderate',
        text: 'Doing easy tasks first feels productive but was linked to worse long-term performance. Many people think best at their preferred time of day, and longer breaks gave a bigger boost. The 50-minute length is a sensible middle, not a proven number.',
        sources: [
          ['KC et al., 2020', 'https://econpapers.repec.org/RePEc:inm:ormnsc:v:66:y:2020:i:10:p:4397-4416'],
          ['Synchrony effect review, 2025', 'https://tandfonline.com/doi/full/10.1080/07420528.2025.2490495'],
          ['Albulescu et al., 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/'],
        ],
      },
      {
        title: 'Balanced (40 / 10, alternating)',
        evidence: 'moderate',
        text: 'Brief, occasional breaks can stop focus from fading over long tasks. Balanced puts your hardest task first, then alternates so two hard tasks never land back to back.',
        sources: [
          ['Ariga & Lleras, 2011', 'https://pubmed.ncbi.nlm.nih.gov/21211793/'],
          ['KC et al., 2020', 'https://econpapers.repec.org/RePEc:inm:ormnsc:v:66:y:2020:i:10:p:4397-4416'],
        ],
      },
    ],
  },
  {
    heading: 'Rules every plan follows',
    items: [
      {
        title: 'Every block has a set time',
        evidence: 'strong',
        text: 'Deciding exactly when you will do something ("At 4:00 I start the essay") makes you much more likely to do it. 94 studies, over 8,000 people.',
        sources: [['Gollwitzer & Sheeran, 2006', 'https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes']],
      },
      {
        title: 'Big work is spread across days',
        evidence: 'strong',
        text: 'Spacing work out instead of cramming is one of only two study techniques rated "high utility" in a major review. Cadence splits each assignment over the days before it is due.',
        sources: [['Dunlosky et al., 2013', 'https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html']],
      },
      {
        title: 'Breaks away from your phone',
        evidence: 'moderate',
        text: 'A break outside helped attention, but not when people used a device during it. Phone breaks were no better than no break at all in another study.',
        sources: [
          ['Univ. of Illinois, 2018', 'https://news.illinois.edu/using-an-electronic-device-counteracts-benefits-of-taking-a-break-in-nature-researchers-find/'],
          ['Albulescu et al., 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/'],
        ],
      },
      {
        title: 'Plans end before bedtime',
        evidence: 'strong',
        text: 'Teens need 8 to 10 hours of sleep, and short sleep is linked to attention and learning problems. Cadence keeps the 30 minutes before your bedtime free.',
        sources: [
          ['AASM', 'https://aasm.org/advocacy/position-statements/teen-sleep-duration-health-advisory/'],
          ['CDC', 'https://www.cdc.gov/healthy-schools/sleep/'],
        ],
      },
      {
        title: 'Honest overload warnings',
        evidence: 'moderate',
        text: 'Almost everyone underestimates how long work takes. Students in one study guessed 34 days for a thesis that took 56. Cadence tells you when work does not fit, instead of quietly cramming it in.',
        sources: [['Buehler, Griffin & Ross, 1994', 'https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf']],
      },
      {
        title: 'Quiz yourself for tests',
        evidence: 'strong',
        text: 'Practicing recall (writing or saying what you remember) beats rereading and highlighting, which rated low.',
        sources: [['Dunlosky et al., 2013', 'https://www.unb.ca/fredericton/cetl/services/teaching-tips/instructional-methods/effective-learning-techniques.html']],
      },
    ],
  },
  {
    heading: 'Colors',
    items: [
      {
        title: 'Why we make no color claims',
        evidence: 'weak',
        text: 'The famous "red sharpens detail, blue boosts creativity" finding did not hold up in larger studies. So Cadence uses calm colors for comfort and meaning only: readable contrast, one accent, and an icon or word alongside every color.',
        sources: [
          ['Mehta & Zhu, 2009', 'https://pubmed.ncbi.nlm.nih.gov/19197022/'],
          ['Steele, 2014 (replication)', 'https://link.springer.com/content/pdf/10.3758/s13423-013-0548-3.pdf'],
        ],
      },
    ],
  },
];

// Quiz-yourself prompts for tests. Prompts only: Cadence does not build quizzes.
export const TEST_PROMPTS = [
  'Close your notes. Write down everything you remember, then check what you missed.',
  'Explain the main ideas out loud, as if you were teaching a friend.',
  'Do practice problems before looking at worked examples.',
  'Write a few questions from your notes and answer them tomorrow without looking.',
  'Study in several short sessions over a few days, not one long one.',
];

// Break ideas that keep you off your phone.
export const BREAK_IDEAS = [
  'Stand up and stretch',
  'Refill your water',
  'Step outside for a minute',
  'Walk around the house',
  'Grab a snack',
  'Look out a window and rest your eyes',
];
