// Study methods, test study types, and the research behind them. Mirrors RESEARCH.md.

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

// ---------------------------------------------------------------------------
// Test study types. Grouped by what the research says works differently,
// not by subject name, so any class (high school or college) fits one.
// `tips` are shown when the type is picked; `steps` fill the study blocks:
//   early  = 4+ days before the test (learn and understand)
//   middle = 2–3 days before (practice from memory)
//   late   = the day before or the day of (test conditions)
// ---------------------------------------------------------------------------
export const STUDY_TYPES = {
  problems: {
    id: 'problems',
    name: 'Problem solving',
    examples: 'Math, physics, chemistry problems, stats, accounting, coding',
    tips: [
      'Do as many practice problems as you can. Solving beats reading solutions.',
      'Mix problem types instead of doing ten of the same kind in a row, so you practice picking the right method.',
      'On a brand-new topic, study one or two worked examples first, then switch to solving on your own.',
      'Redo every problem you got wrong, a day later, without looking.',
    ],
    steps: {
      early: [
        'Study 2 worked examples, then solve 4–5 similar problems without looking',
        'Work through the problem types you find hardest, one type at a time',
      ],
      middle: [
        'Mixed set: 8–10 problems from different sections, no notes',
        'Redo the problems you missed last time, then check each step',
      ],
      late: [
        'Practice test: mixed problems, timed, no notes',
        'Redo every problem you missed on your practice test',
      ],
    },
  },
  memory: {
    id: 'memory',
    name: 'Memorizing',
    examples: 'Vocabulary, definitions, dates, formulas, anatomy, terms',
    tips: [
      'Use flashcards, and say the answer before you flip. Recognizing it isn\'t enough.',
      'Shuffle the deck and keep the cards you miss in a separate pile.',
      'Several short sessions over a few days beat one long session.',
    ],
    steps: {
      early: [
        'Make flashcards for the new terms, then go through them once',
        'Quiz yourself on every card. Answer out loud before flipping',
      ],
      middle: [
        'Shuffle and quiz yourself again. Put missed cards in a separate pile',
        'Go through only your missed pile until each card is right',
      ],
      late: [
        'Full self-test, shuffled, no peeking. Note which ones you miss',
        'Quick final review of your missed pile only',
      ],
    },
  },
  concepts: {
    id: 'concepts',
    name: 'Understanding concepts',
    examples: 'Biology, history, psychology, government, economics, earth science',
    tips: [
      'After reading, close the book and write down everything you remember. Then check what you missed.',
      'Ask yourself "why?" and "how?" about each main idea, and answer in your own words.',
      'Explain the ideas out loud as if teaching someone. Gaps show up fast.',
      'Finish with practice questions, not rereading.',
    ],
    steps: {
      early: [
        'Read one section, then close it and write a summary from memory',
        'Make a one-page map of how the main ideas connect',
      ],
      middle: [
        'Brain dump: write everything you know about one topic, then check your notes',
        'Answer "why" and "how" questions about each key idea, out loud',
      ],
      late: [
        'Practice questions under test conditions, no notes',
        'Explain each main topic out loud without notes, then fix what you missed',
      ],
    },
  },
  writing: {
    id: 'writing',
    name: 'Essays and analysis',
    examples: 'English, literature, history essays, DBQs, short answers',
    tips: [
      'List the likely prompts and outline an answer to each.',
      'Practice recalling your key evidence and quotes from memory.',
      'Write at least one practice answer under a time limit, just like the real test.',
      'Check practice answers against the rubric and fix the weakest part.',
    ],
    steps: {
      early: [
        'List likely essay prompts and outline an answer for each',
        'Pick your key evidence or quotes for each topic',
      ],
      middle: [
        'Recall your evidence and quotes from memory, then check',
        'Write one practice paragraph with a timer',
      ],
      late: [
        'Timed practice essay, test conditions',
        'Check your practice essay against the rubric and rewrite the weakest part',
      ],
    },
  },
  language: {
    id: 'language',
    name: 'World language',
    examples: 'Spanish, French, Mandarin, ASL, Latin and others',
    tips: [
      'Practice vocabulary with flashcards spread over several days.',
      'Produce the language: write and say your own sentences, don\'t just read them.',
      'Mix grammar drills, like different tenses, instead of practicing one at a time.',
    ],
    steps: {
      early: [
        'Learn the new vocabulary with flashcards, saying each word out loud',
        'Write 5–8 sentences using this unit\'s grammar',
      ],
      middle: [
        'Mixed grammar drills, no notes, then check',
        'Speak or write about a topic for 5 minutes using the new vocabulary',
      ],
      late: [
        'Practice test or speaking practice without notes',
        'Review only the words and rules you missed',
      ],
    },
  },
  mixed: {
    id: 'mixed',
    name: 'Mixed or not sure',
    examples: 'A bit of everything',
    tips: [
      'Quiz yourself instead of rereading. Recall is what builds memory.',
      'Spread studying over several days.',
      'End with a practice test in the same format as the real one.',
    ],
    steps: {
      early: [
        'Go through your notes, then write down everything you remember without looking',
        'Make practice questions from your notes',
      ],
      middle: [
        'Answer your practice questions from memory, then check',
        'Focus on whatever you got wrong last time',
      ],
      late: [
        'Practice test, same format as the real one, no notes',
        'Review only what you missed on the practice test',
      ],
    },
  },
};

export const studyTypeOf = (a) => STUDY_TYPES[a?.studyType] || STUDY_TYPES.mixed;

// Which step a study block gets: phase by days until the test, then rotate
// through that phase's steps for each block of the day.
export function studyStep(a, daysLeft, nth) {
  const t = studyTypeOf(a);
  const phase = daysLeft >= 4 ? 'early' : daysLeft >= 2 ? 'middle' : 'late';
  const list = t.steps[phase];
  return list[nth % list.length];
}

// ---------------------------------------------------------------------------
// The science page. Strong findings sit near the top of each section without
// sorting strictly from strongest to weakest.
// ---------------------------------------------------------------------------
const SRC = {
  dunlosky: ['Dunlosky et al., 2013', 'https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html'],
  gollwitzer: ['Gollwitzer & Sheeran, 2006', 'https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes'],
  albulescu: ['Albulescu et al., 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/'],
  kc: ['KC et al., 2020', 'https://econpapers.repec.org/RePEc:inm:ormnsc:v:66:y:2020:i:10:p:4397-4416'],
  rohrer: ['Rohrer et al., 2020 (WWC review)', 'https://ies.ed.gov/ncee/wwc/Study/88770'],
  bisra: ['Bisra et al., 2018', 'https://www.bps.org.uk/research-digest/self-explanation-powerful-learning-technique-according-meta-analysis-64-studies'],
  adesope: ['Adesope et al., 2017', 'https://www.learningscientists.org/blog/2017/2/9-1'],
  spacedRetrieval: ['Spaced retrieval meta-analysis, 2020', 'https://link.springer.com/10.1007/s10648-020-09572-8'],
  kalyuga: ['Kalyuga, 2007', 'https://link.springer.com/article/10.1007%2Fs10648-007-9054-3'],
};

export const SCIENCE = [
  {
    heading: 'How every plan works',
    items: [
      {
        title: 'Big work is spread across days',
        evidence: 'strong',
        text: 'Spacing work out instead of cramming is one of only two study techniques rated "high utility" in a major review. Cadence splits each assignment over the days before it is due.',
        sources: [SRC.dunlosky],
      },
      {
        title: 'Breaks away from your phone',
        evidence: 'moderate',
        text: 'A break outside helped attention, but not when people used a device during it. Phone breaks were no better than no break at all in another study.',
        sources: [
          ['Univ. of Illinois, 2018', 'https://news.illinois.edu/using-an-electronic-device-counteracts-benefits-of-taking-a-break-in-nature-researchers-find/'],
          SRC.albulescu,
        ],
      },
      {
        title: 'Every block has a set time',
        evidence: 'strong',
        text: 'Deciding exactly when you will do something ("At 4:00 I start the essay") makes you much more likely to do it. 94 studies, over 8,000 people.',
        sources: [SRC.gollwitzer],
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
        title: 'Honest overload warnings and check-ins',
        evidence: 'moderate',
        text: 'Almost everyone underestimates how long work takes. Students in one study guessed 34 days for a thesis that took 56. Cadence warns when work does not fit, and asks if you\'re done when your planned time runs out.',
        sources: [['Buehler, Griffin & Ross, 1994', 'https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf']],
      },
    ],
  },
  {
    heading: 'Studying for tests',
    intro: 'Different kinds of tests call for different studying. Pick a study type when you add a test, and Cadence fills your study blocks with matching steps.',
    items: [
      {
        title: 'Quiz yourself, for every subject',
        evidence: 'strong',
        text: 'Practice tests beat rereading across 118 studies, and helped even on new kinds of questions. Matching your practice to the real test format adds a little more.',
        sources: [SRC.adesope, SRC.dunlosky],
      },
      {
        title: 'Problem solving: mix problem types',
        evidence: 'strong',
        text: 'In a randomized trial with 54 seventh-grade math classes, students who mixed problem types scored 61% on a surprise test versus 38% for students who practiced one type at a time.',
        sources: [SRC.rohrer],
      },
      {
        title: 'New topic? Start with worked examples',
        evidence: 'moderate',
        text: 'Beginners learn more from studying worked examples first. Once you know the basics, solving problems yourself works better, so Cadence switches you to practice problems.',
        sources: [SRC.kalyuga],
      },
      {
        title: 'Memorizing: spaced flashcards',
        evidence: 'strong',
        text: 'Spreading self-quizzing across sessions gave a strong benefit over doing it all at once.',
        sources: [SRC.spacedRetrieval, SRC.dunlosky],
      },
      {
        title: 'Concepts: explain it to yourself',
        evidence: 'moderate',
        text: 'Explaining ideas in your own words while studying had a medium-sized benefit across 64 studies. Asking yourself "why?" also helps.',
        sources: [SRC.bisra, SRC.dunlosky],
      },
    ],
  },
  {
    heading: 'Study methods',
    intro: 'No study has found one perfect work-to-break ratio. These are research-informed starting points. Try each for a few days and keep what works for you.',
    items: [
      {
        title: 'Deep Blocks (50 / 10, hardest first)',
        evidence: 'moderate',
        text: 'Doing easy tasks first feels productive but was linked to worse long-term performance. Many people think best at their preferred time of day, and longer breaks gave a bigger boost. The 50-minute length is a sensible middle, not a proven number.',
        sources: [SRC.kc, ['Synchrony effect review, 2025', 'https://tandfonline.com/doi/full/10.1080/07420528.2025.2490495'], SRC.albulescu],
      },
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
        title: 'Balanced (40 / 10, alternating)',
        evidence: 'moderate',
        text: 'Brief, occasional breaks can stop focus from fading over long tasks. Balanced puts your hardest task first, then alternates so two hard tasks never land back to back.',
        sources: [['Ariga & Lleras, 2011', 'https://pubmed.ncbi.nlm.nih.gov/21211793/'], SRC.kc],
      },
    ],
  },
  {
    heading: 'What Cadence leaves out',
    items: [
      {
        title: 'No points, streaks or leaderboards',
        evidence: 'mixed',
        text: 'Reviews find small average benefits from gamification, but results vary a lot. In one semester-long class study, the gamified course lowered motivation and final exam scores. Cadence shows your progress with check-offs and logged time instead.',
        sources: [
          ['Sailer & Homner, 2020', 'https://link.springer.com/article/10.1007/s10648-019-09498-w'],
          ['Hanus & Fox, 2015', 'https://dblp.org/rec/journals/ce/HanusF15'],
        ],
      },
      {
        title: 'No claims about colors and focus',
        evidence: 'weak',
        text: 'The famous "red sharpens detail, blue boosts creativity" finding did not hold up in larger studies. Cadence uses calm colors for comfort and meaning only: readable contrast and an icon or word alongside every color.',
        sources: [
          ['Mehta & Zhu, 2009', 'https://pubmed.ncbi.nlm.nih.gov/19197022/'],
          ['Steele, 2014 (replication)', 'https://link.springer.com/content/pdf/10.3758/s13423-013-0548-3.pdf'],
        ],
      },
    ],
  },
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
