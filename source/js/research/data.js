// Everything the recorder says. Text and numbers come from izacting.com/research; AROMA's come from arXiv:2611.26843v1.
const PAPER = 'https://arxiv.org/abs/2611.26843';

export const ABOUT = {
  title: 'Making AI behaviour easier to read and steer',
  text: 'I build and study interfaces that make AI behaviour more controllable, interpretable and aligned with what people intend. My work pairs large-scale analysis of human and AI conversation with interactive systems that expose its context.',
  path: [
    ['Sept 2025 to now', 'NYU Tandon, COPHEE Lab', 'Graduate Researcher, advised by Prof. Vedant Das Swain'],
    ['2021 to 2025', 'GovTech Singapore', 'Senior UX Designer, led research for CC4'],
  ],
};

// ---------- AROMA: the eight role states and how one leads to the next (Tables 4, 14, 15 and 16) ----------
// Formulating is under 1% of segments and has no row in the paper's tables, so its number is -1.
export const ROLES = [
  ['Exploring', 'Ask, nurturant', 0],
  ['Suggesting', 'Ask, action-facilitating', 1],
  ['Reflecting', 'Repeat back, nurturant', 6],
  ['Formulating', 'Repeat back, action-facilitating', -1],
  ['Affirming', 'Acknowledge, nurturant', 4],
  ['Relating', 'Acknowledge, action-facilitating', 5],
  ['Reframing', 'Advise, nurturant', 2],
  ['Directing', 'Advise, action-facilitating', 3],
];
export const CONTEXTS = [
  {
    name: 'Interviewing',
    full: 'Motivational interviewing',
    src: 'Table 14, AnnoMI, 2,083 segments',
    m: [
      [0.463, 0.008, 0.044, 0.057, 0.116, 0.001, 0.311],
      [0.381, 0, 0.048, 0.19, 0.143, 0.048, 0.19],
      [0.319, 0.009, 0.115, 0.159, 0.124, 0.009, 0.265],
      [0.189, 0.022, 0.065, 0.427, 0.157, 0.027, 0.114],
      [0.324, 0.004, 0.061, 0.097, 0.247, 0.004, 0.263],
      [0.167, 0, 0, 0.333, 0.5, 0, 0],
      [0.383, 0.014, 0.066, 0.066, 0.122, 0.003, 0.347],
    ],
  },
  {
    name: 'Peer',
    full: 'Peer support',
    src: 'Table 15, ESConv, 2,275 segments',
    m: [
      [0.319, 0.015, 0.047, 0.2, 0.319, 0.019, 0.082],
      [0.167, 0, 0.042, 0.5, 0.292, 0, 0],
      [0.081, 0.023, 0.093, 0.349, 0.395, 0.035, 0.023],
      [0.114, 0.009, 0.04, 0.419, 0.355, 0.053, 0.011],
      [0.135, 0.013, 0.04, 0.251, 0.486, 0.051, 0.024],
      [0.055, 0, 0.014, 0.466, 0.425, 0.041, 0],
      [0.358, 0, 0.012, 0.21, 0.383, 0, 0.037],
    ],
  },
  {
    name: 'Counselling',
    full: 'Counselling',
    src: 'Table 16, HOPE, 2,929 segments',
    m: [
      [0.553, 0.007, 0.034, 0.071, 0.03, 0.001, 0.303],
      [0.379, 0.034, 0, 0.31, 0.069, 0, 0.207],
      [0.417, 0.016, 0.071, 0.213, 0.047, 0, 0.236],
      [0.315, 0.014, 0.065, 0.283, 0.079, 0.007, 0.237],
      [0.463, 0.009, 0.111, 0.13, 0.028, 0, 0.259],
      [0.25, 0, 0, 0.25, 0.25, 0, 0.25],
      [0.482, 0.011, 0.046, 0.072, 0.03, 0, 0.359],
    ],
  },
];
export const chance = (c, from, to) => {
  const a = ROLES[from][2],
    b = ROLES[to][2];
  return a < 0 || b < 0 ? 0 : CONTEXTS[c].m[a][b];
};

// ---------- the records ----------
// scope: what the two channels show. sw = share of turns that change role, amp = loudness, both 0 to 1.
export const RECORDS = [
  {
    id: 'aroma',
    name: 'AROMA',
    kind: 'Paper, NYU COPHEE Lab',
    when: 'Nov 2026',
    head: 'arXiv:2611.26843 · cs.HC (Nov 2026)',
    title: 'AROMA: Role Theory for AI Support',
    stat: '99,872 segments // 7,515 conversations // 13 datasets',
    points: ['8 role states (4 orientations × 2 support types)', 'Role switching: 62% human vs 36% AI', 'Markov steering: 70–85% lower divergence'],
    fig: 'net',
    scope: { a: 'CH1 HUMAN // 62%', b: 'CH2 AI // 36%', foot: 'SIGNAL // ROLE SWITCHES PER TURN', sw: [0.62, 0.36], amp: [1, 1] },
    audio: { h: 'How supporters move between roles', p: ['Press a role to see what a human supporter tends to do next.'], fig: 'net' },
    data: { h: 'AI supporters stay in one role and rarely reflect back', charts: ['switch', 'odds'] },
    synthesis: {
      h: 'Steering by role brings AI closer to people',
      p: [
        'Before each turn, the model is told which role to take, drawn from how human supporters move between roles.',
        'Tested on simulated conversations. Its effect on real people is future work.',
      ],
      charts: ['steer'],
      links: [['Read the paper', PAPER]],
      small: 'Issac Ting, Ethan Pan, Koustuv Saha, Hua Shen, Kevin Chow, Vedant Das Swain. CHI 2027.',
    },
  },
  {
    id: 'cc4',
    name: 'AI-Powered Career Systems',
    kind: 'Applied research, GovTech',
    when: '2021 to 2025',
    head: 'GovTech Singapore · 2021 to 2025',
    title: 'When coaches don’t trust the AI',
    stat: '50,000+ job seekers // 219 participants // 5 surveys',
    points: ['Led research for the CC4 coaching platform', 'Found the interaction was at fault, not the model', 'Rebuilt it around the coach’s own judgement'],
    fig: 'cc4',
    scope: { a: 'CH1 BEFORE // 56.8%', b: 'CH2 AFTER // 70.0%', foot: 'SIGNAL // FEATURE SATISFACTION', sw: [0.5, 0.5], amp: [0.568, 0.7] },
    audio: {
      h: 'The model wasn’t the problem',
      p: [
        'The Career Health Index, an AI feature, was underperforming, and the assumption was that its predictions needed work.',
        'Surveys, usability studies and workflow reviews showed that coaches didn’t trust a black box placed in a workflow that gave them no say over it.',
      ],
      fig: 'cc4',
    },
    data: {
      h: 'Satisfaction recovered once coaches could question the AI',
      charts: ['recover'],
      stats: [
        ['27 → 10 min', 'research time per client'],
        ['94.4%', 'usability rating'],
        ['83.4%', 'effectiveness rating'],
      ],
    },
    synthesis: {
      h: 'Give people the material, not the answer',
      p: [
        'A dashboard of explorable industry and job data replaced the single AI recommendation, so coaches could form their own view.',
        'Five survey cycles over two years tracked each change, and co-design workshops checked it against real practice.',
      ],
    },
  },
  {
    id: 'rtl',
    name: 'Research Tool Library',
    kind: 'Open source',
    when: 'Svelte, D3.js',
    head: 'Open source · Svelte and D3.js',
    title: 'Research Tool Library',
    stat: 'Conversation analysis // annotation workflows',
    points: ['Components for studying human and AI conversation', 'Made to be combined into research dashboards'],
    fig: 'rtl',
    scope: { a: 'CH1 TRANSCRIPT', b: 'CH2 CODES', foot: 'NO SIGNAL // TOOL', sw: [0.5, 0.5], amp: [0.12, 0.12] },
    audio: {
      h: 'Tools for reading conversations closely',
      p: [
        'Coding a conversation means going between the transcript, the codes and the pattern across many sessions.',
        'These Svelte components cover each step, and are designed to be put together into a dashboard for one study.',
      ],
      fig: 'rtl',
    },
    data: {
      h: 'What’s in the library',
      list: [
        'Transcript viewers',
        'Coding forms',
        'Topology networks',
        'State transition flows',
        'Co-occurrence matrices',
        'Document portraits',
        'Multi-track timelines',
      ],
    },
    synthesis: {
      h: 'Free to use',
      p: ['Try the components in the guide, or take the code.'],
      links: [
        ['Open the live demo', 'https://rtl-toolkit-guide.vercel.app/'],
        ['See the research repository', 'https://researchrepo.vercel.app/'],
        ['Get the code on GitHub', 'https://github.com/issacting93/RTL-v2'],
      ],
    },
  },
  {
    id: 'spectrum',
    name: 'Spectrum',
    kind: 'Independent work',
    when: 'Prototype',
    head: 'Spectrum · Prototype',
    title: 'Spectrum: Making requests without speech',
    stat: 'Augmentative communication // adaptive interface',
    points: ['For non-verbal people at service counters', 'Requests built from ready-made blocks'],
    fig: 'spectrum',
    scope: { a: 'CH1 CLIENT', b: 'CH2 COUNTER', foot: 'NO SIGNAL // PROTOTYPE', sw: [0.5, 0.5], amp: [0.12, 0.12] },
    audio: {
      h: 'Asking for something exact, without speech',
      p: [
        'At a government counter, a non-verbal person has to make an exact request to someone who may not know how to help.',
        'Formative research with service staff and accessibility specialists shaped how Spectrum works.',
      ],
      fig: 'spectrum',
    },
    data: {
      h: 'Two parts working together',
      rows: [
        ['Structured intent', 'People build a precise request from set blocks of meaning'],
        ['Adaptive interface', 'The screen rearranges itself for the service and the conversation so far'],
      ],
      p: ['Methods: formative research, interaction design, adaptive UI.'],
    },
    synthesis: { h: 'A working prototype', p: ['It is open to try.'], links: [['Open the prototype', 'https://spectrum-puce-alpha.vercel.app/']] },
  },
  {
    id: 'crafts',
    name: 'Endangered Crafts & Skills',
    kind: 'Independent work',
    when: 'Interactive index',
    head: 'Independent work · Interactive index',
    title: 'Endangered Crafts & Skills',
    stat: 'Data aggregation // heritage preservation',
    points: ['One index of crafts and skills at risk of vanishing', 'Drawn from national and UNESCO registers'],
    fig: 'crafts',
    scope: { a: 'CH1 CRAFTS', b: 'CH2 REGISTERS', foot: 'NO SIGNAL // INDEX', sw: [0.5, 0.5], amp: [0.12, 0.12] },
    audio: {
      h: 'Threatened crafts, in one place',
      p: [
        'Records of threatened crafts sit in separate registers, each with its own scope.',
        'This index brings traditional crafts, knowledge systems and skills together as one map.',
      ],
      fig: 'crafts',
    },
    data: {
      h: 'Where the entries come from',
      rows: [
        ['HCA Red List', 'Heritage Crafts’ list of endangered crafts'],
        ['UNESCO ICH DataHub', 'Live data on intangible cultural heritage'],
        ['National registers', 'Heritage lists from around the world'],
      ],
    },
    synthesis: {
      h: 'Explore the index',
      p: ['Every craft is a point on the map. Open it to follow the links between them.'],
      links: [['Open the index', 'https://endangered-skills.vercel.app/']],
    },
  },
];
export const FIGS = {
  cc4: 'The Industry Occupation Insights dashboard',
  rtl: 'The AROMA annotation tool, built with the library',
  spectrum: 'The Spectrum prototype with a list of ready-made requests',
  crafts: 'A dark map of crafts drawn as linked points',
};
