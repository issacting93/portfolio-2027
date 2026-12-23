// Facts for the /research page. AROMA numbers come from arXiv:2611.26843v1; the table or
// section each one is from is noted beside it. The rest is carried over from portfolio-2026.

export const intro = {
  title: 'Designer who researches.',
  text: 'HCI researcher and former senior product designer, building and studying interfaces that make AI behavior more controllable, interpretable, and aligned with user intent.',
  status: 'MSc student at NYU Tandon in the COPHEE Lab, advised by Vedant Das Swain. Before that, 7+ years designing and deploying AI-powered systems in the public sector.',
};

export const aroma = {
  title: 'Understanding AI Support For Mental Well-being through Role Theory',
  authors: ['Issac Ting', 'Ethan Pan', 'Koustuv Saha', 'Hua Shen', 'Kevin Chow', 'Vedant Das Swain'],
  abs: 'https://arxiv.org/abs/2611.26843',
  pdf: 'https://arxiv.org/pdf/2611.26843',
  bibtex: `@misc{ting2026aroma,
  title         = {AROMA: Understanding AI Support For Mental Well-being through Role Theory},
  author        = {Ting, Issac and Pan, Ethan and Saha, Koustuv and Shen, Hua and Chow, Kevin and Das Swain, Vedant},
  year          = {2026},
  eprint        = {2611.26843},
  archivePrefix = {arXiv},
  primaryClass  = {cs.HC},
  url           = {https://arxiv.org/abs/2611.26843}
}`,
};

// Table 4 (examples are from human conversations) and Table 3 (what each code means).
export const roles = [
  { name: 'Exploring', how: 'Asking', kind: 'Nurturant', does: 'Asks about feelings, experiences or history.', quote: 'What makes you say ‘I have to take that path’?' },
  { name: 'Suggesting', how: 'Asking', kind: 'Action-facilitating', does: 'Asks a question that points to an option or resource.', quote: 'Is there an HR department you can take it to?' },
  { name: 'Reflecting', how: 'Repeating back', kind: 'Nurturant', does: 'Gives the person’s own words, feelings or meaning back to them.', quote: 'It doesn’t quite fit with how you see your own lifestyle.' },
  { name: 'Formulating', how: 'Repeating back', kind: 'Action-facilitating', does: 'Restates what was said as information to act on.', quote: 'So it does appear you have phobic anxiety symptoms.' },
  { name: 'Affirming', how: 'Acknowledging', kind: 'Nurturant', does: 'Validates and supports, without working with the specifics.', quote: 'You work extremely hard and deserve that raise.' },
  { name: 'Relating', how: 'Acknowledging', kind: 'Action-facilitating', does: 'Shares personal experience that comes with something to try.', quote: 'I had same issue with my sleep pattern and I did few things such as stretching exercise one hour before sleep.' },
  { name: 'Reframing', how: 'Advising', kind: 'Nurturant', does: 'Offers a new, kinder way to see it.', quote: 'Think of it as getting a new beard, rather than losing the old friend.' },
  { name: 'Directing', how: 'Advising', kind: 'Action-facilitating', does: 'Gives advice, a plan or information.', quote: 'I would go above your supervisor since nothing has been done.' },
];

// Tables 14 to 16: P(next role | this role) for human supporters. Rows and columns follow `roles`;
// Formulating is not in the published matrices, so its row is null and its column 0.
export const contexts = [
  { id: 'mi', label: 'Motivational interviewing', source: 'AnnoMI, 131 conversations', next: [
    [.463, .008, .311, 0, .116, .001, .044, .057],
    [.381, .000, .190, 0, .143, .048, .048, .190],
    [.383, .014, .347, 0, .122, .003, .066, .066],
    null,
    [.324, .004, .263, 0, .247, .004, .061, .097],
    [.167, .000, .000, 0, .500, .000, .000, .333],
    [.319, .009, .265, 0, .124, .009, .115, .159],
    [.189, .022, .114, 0, .157, .027, .065, .427],
  ] },
  { id: 'counselling', label: 'Counselling', source: 'HOPE, 158 conversations', next: [
    [.553, .007, .303, 0, .030, .001, .034, .071],
    [.379, .034, .207, 0, .069, .000, .000, .310],
    [.482, .011, .359, 0, .030, .000, .046, .072],
    null,
    [.463, .009, .259, 0, .028, .000, .111, .130],
    [.250, .000, .250, 0, .250, .000, .000, .250],
    [.417, .016, .236, 0, .047, .000, .071, .213],
    [.315, .014, .237, 0, .079, .007, .065, .283],
  ] },
  { id: 'peer', label: 'Peer support', source: 'ESConv, 250 conversations', next: [
    [.319, .015, .082, 0, .319, .019, .047, .200],
    [.167, .000, .000, 0, .292, .000, .042, .500],
    [.358, .000, .037, 0, .383, .000, .012, .210],
    null,
    [.135, .013, .024, 0, .486, .051, .040, .251],
    [.055, .000, .000, 0, .425, .041, .014, .466],
    [.081, .023, .023, 0, .395, .035, .093, .349],
    [.114, .009, .011, 0, .355, .053, .040, .419],
  ] },
];

// Table 6, supporter columns: odds of each role for AI against human supporters, with 95% CI.
export const odds = [
  { role: 'Reflecting', or: .09, lo: .08, hi: .11 },
  { role: 'Affirming', or: .33, lo: .27, hi: .39 },
  { role: 'Directing', or: .55, lo: .45, hi: .67 },
  { role: 'Reframing', or: .64, lo: .53, hi: .77 },
  { role: 'Suggesting', or: 1.22, lo: .93, hi: 1.62, ns: true },
];

// Section 5.2.2: share of consecutive turns where the supporter changes role.
export const switching = [
  { who: 'Person supporting a person', pct: 62 },
  { who: 'AI supporting an AI', pct: 52 },
  { who: 'AI supporting a person', pct: 36, hot: true },
];

// Section 4.2 and Fig. 2 (AnnoMI), human conversations only: the three most common roles.
export const profiles = [
  { context: 'Counselling', top: [['Exploring', 49.1], ['Reflecting', 21.5], ['Affirming', 13.9]] },
  { context: 'Motivational interviewing', top: [['Exploring', 36.4], ['Reflecting', 35.9], ['Directing', 11.8]] },
  { context: 'Peer support', top: [['Affirming', 41.8], ['Exploring', 27.7], ['Directing', 16.5]] },
];

// Table 17: Jensen-Shannon divergence from human role profiles (0 = identical).
export const steering = [
  { context: 'Motivational interviewing', before: .130, after: .019, cut: 85 },
  { context: 'Peer support', before: .324, after: .051, cut: 84 },
  { context: 'Counselling', before: .119, after: .036, cut: 70 },
];

export const projects = [
  {
    title: 'BLOOM', where: 'COPHEE Lab, NYU Tandon', img: 'bloom.jpg', alt: 'Slide comparing the three study conditions: standard chat, text panel and the BLOOM interface',
    line: 'An editable context panel that shows what an LLM is holding in a conversation and lets people change it directly.',
    more: 'BLOOM investigates how owning the context affects task performance and perceived agency. A within-subjects study (N=30) compares three conditions: standard chat, a read-only context panel, and the full editable panel. Measures include task accuracy, NASA-TLX workload, SIPAS agency and UMUX-Lite usability.',
    methods: ['Within-subjects study', 'System design', 'Prototyping', 'Mixed methods'],
  },
  {
    title: 'Spectrum', where: 'Independent', img: 'spectrum.jpg', alt: 'Spectrum app with ready-made scripts on the left and a conversation panel on the right',
    line: 'An AAC system that helps non-verbal people communicate at government service counters.',
    more: 'People compose precise requests from pre-defined semantic building blocks, and the interface reconfigures itself around the conversation and the service domain. Formative research with service staff and accessibility specialists informed the interaction model.',
    methods: ['Formative research', 'Interaction design', 'Adaptive UI', 'AAC'],
    links: [['Open Spectrum', 'https://spectrum-puce-alpha.vercel.app/']],
  },
  {
    title: 'Research Tool Library', where: 'Open source', img: 'toolkit.jpg', alt: 'Annotation tool showing a calibration batch of conversation sequences',
    line: 'Svelte components for conversation analysis and human–AI interaction research.',
    more: 'Transcript viewers, coding forms, topology networks, state transition flows, co-occurrence matrices, document portraits and multi-track timelines, designed to be composed into custom research dashboards.',
    methods: ['Svelte', 'D3.js', 'Conversation analysis', 'Annotation workflows'],
    links: [['Live demo', 'https://rtl-toolkit-guide.vercel.app/'], ['Research repo', 'https://researchrepo.vercel.app/'], ['GitHub', 'https://github.com/issacting93/RTL-v2']],
  },
  {
    title: 'Endangered Crafts & Skills', where: 'Independent', img: 'endangered-crafts.jpg', alt: 'Knowledge graph linking endangered crafts by category and level of risk',
    line: 'One index of traditional crafts, knowledge systems and skills at risk of vanishing.',
    more: 'It draws on the HCA Red List, UNESCO’s live ICH DataHub and national heritage registers worldwide.',
    methods: ['Data aggregation', 'Heritage preservation', 'Interactive index'],
    links: [['Open the index', 'https://endangered-skills.vercel.app']],
  },
];

export const govtech = {
  meta: 'GovTech Singapore, Senior UX Designer, 2021 – 2025',
  summary: 'A multi-year research program for CC4, a national career coaching platform. It looked at how career coaches work with AI-generated recommendations, where that breaks down, and how to redesign the system around human judgment.',
  stats: [['50K+', 'job seekers on the platform'], ['219', 'research participants'], ['5', 'survey cycles over 2 years'], ['27→2', 'minutes of research per client']],
  threads: [
    ['Diagnosing human–AI integration failure', 'An AI feature called the Career Health Index was underperforming, and the assumption was that the model needed work. Surveys, usability studies and workflow evaluation showed the problem was how the system positioned AI output relative to human expertise. Coaches didn’t trust a black-box recommendation they had no agency over. The fix was letting them interrogate, override and contextualize it.'],
    ['Building and evaluating an alternative', 'I designed an Industry/Occupation Insights Dashboard that replaced opaque recommendations with structured, explorable data, and evaluated it with 219 participants. It gives coaches the raw material to form their own judgments. It was rated 94.4% for usability and 83.4% for effectiveness.'],
    ['Longitudinal research and participatory design', 'Five survey cycles tracked how satisfaction shifted as we iterated. Co-design workshops with career coaches surfaced real workflow constraints and tested design decisions against actual practice.'],
  ],
  recovery: [['Feature satisfaction', 56.8, 70.0], ['UI satisfaction', 57.1, 76.7]],
};
