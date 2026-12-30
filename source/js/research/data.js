// Everything the recorder says. The words come from izacting.com/research and ../data.js; AROMA's from arXiv:2611.26843.
// links: the keys under the display, in order: [word on the key, address, what a screen reader says]. "./#code" is that project's page on this site.
const PAPER = 'https://arxiv.org/abs/2611.26843';

export const ABOUT = {
  title: 'Making AI behaviour easier to read and steer',
  text: 'I build and study interfaces that make AI behaviour more controllable, interpretable and aligned with what people intend.',
  path: [
    ['Sept 2025 to now', 'NYU Tandon, COPHEE Lab', 'Graduate Researcher, advised by Prof. Vedant Das Swain'],
    ['2021 to 2025', 'GovTech Singapore', 'Senior UX Designer, led research for CC4'],
  ],
};

export const RECORDS = [
  {
    id: 'aroma',
    name: 'AROMA',
    kind: 'Paper, NYU COPHEE Lab',
    when: 'Nov 2026',
    head: 'arXiv paper · Nov 2026',
    title: 'AROMA: Role Theory for AI Support',
    text: 'A study of the roles people and AI take in support conversations. Steering AI by role brought it closer to how people do it, in simulation.',
    thumb: ['media/aro.webp', 'Two diagrams of how human and AI supporters move between roles'],
    links: [['Read more', PAPER, 'Read the AROMA paper on arXiv']],
  },
  {
    id: 'cc4',
    name: 'AI-Powered Career Systems',
    kind: 'Applied research, GovTech',
    when: '2021 to 2025',
    head: 'GovTech Singapore · 2021 to 2025',
    title: 'When coaches don’t trust the AI',
    text: 'Research for CC4, a career coaching platform. Coaches didn’t trust an AI feature that gave them no say, so a dashboard of industry and job data replaced its single recommendation.',
    thumb: ['media/rec/cc4.webp', 'The Industry Occupation Insights dashboard'],
    links: [['Read more', './#cc4', 'Read more about the CC4 project']],
  },
  {
    id: 'rtl',
    name: 'Research Tool Library',
    kind: 'Open source',
    when: 'Svelte, D3.js',
    head: 'Open source · Svelte and D3.js',
    title: 'Research Tool Library',
    text: 'Components for studying conversations between people and AI, made to be combined into research dashboards.',
    thumb: ['media/rec/rtl.webp', 'The AROMA annotation tool, built with the library'],
    links: [
      ['Read more', './#rtl', 'Read more about the Research Tool Library'],
      ['Demo', 'https://rtl-toolkit-guide.vercel.app/', 'Demo of the Research Tool Library'],
      ['GitHub', 'https://github.com/issacting93/RTL-v2', 'GitHub code of the Research Tool Library'],
      ['Repo', 'https://researchrepo.vercel.app/', 'Repo: the research repository'],
    ],
  },
  {
    id: 'crafts',
    name: 'Endangered Crafts & Skills',
    kind: 'Independent work',
    when: 'Index',
    head: 'Independent work · Interactive index',
    title: 'Endangered Crafts & Skills',
    text: 'An index of crafts and skills that are at risk of disappearing, drawn from UNESCO, the HCA Red List and national registers.',
    thumb: ['media/rec/crafts.webp', 'A dark map of crafts drawn as linked points'],
    links: [
      ['Read more', './#crf', 'Read more about Endangered Crafts and Skills'],
      ['Open the index', 'https://endangered-skills.vercel.app/', 'Open the index of endangered crafts'],
    ],
  },
];
