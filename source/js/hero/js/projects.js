// The case studies shown here, in the words of the portfolio. Each says which device it wants and which screens it shows, in order.
const S = (file, alt, o) => ({ src: `screens/${file}.webp`, alt, ...o }), dark = { ground: '#131313' }, night = { ground: '#0c1418' }, dial = { ground: '#f4f5f5' }, top = { fit: 'top' }, fill = { fit: 'fill' }, page = { fit: 'page' };
export const PROJECTS = [
  { code: 'CC4', title: 'CC4 Rework', org: 'Workforce Singapore × GovTech', year: '2024', role: 'Senior UX designer', line: 'Career coaches were buried in admin. They typed the same data twice and had no overview of their clients.', shape: 'desktop',
    sheets: [S('cc4-tasks', 'Upcoming tasks', page), S('cc4-client', 'Client page', top), S('cc4-index', 'Employability Index', page)] },
  { code: 'IOI', title: 'Industry Occupation Insights', org: 'Workforce Singapore', year: '2024', role: 'Senior UX designer', line: 'Coaches spent 27 minutes per client looking up industries and jobs across many sources.', shape: 'desktop',
    sheets: [S('ioi-board', 'Dashboard', { ground: '#f8fafc', fit: 'page' }), S('ioi-path', 'Career path', { ground: '#f8fafc', fit: 'page' }), S('ioi-map', 'Job transformation map', top)] },
  { code: 'EMB', title: 'Ember', org: 'Singtel', year: '2019', role: 'Pioneer designer, one of three', line: 'Singtel had three versions of the same button, and 30 designers who could not see each other’s work.', shape: 'phone',
    sheets: [S('emb-home', 'Home, with StepUp', fill), S('emb-map', 'Map', fill), S('emb-trip', 'Travel insurance', fill)] },
  { code: 'HCV', title: 'hi!Carnival', org: 'Singtel', year: '2019', role: 'Concept, UX, UI and animation', line: 'Most mobile games assume you already know how to play. Many of Singtel’s prepaid customers had never played one.', shape: 'phone',
    sheets: [S('hcv-stall', 'The stall', fill), S('hcv-cast', 'Catching a fish', fill), S('hcv-catch', 'A gold fish', fill)] },
  { code: 'STP', title: 'StepUp', org: 'Singtel & AIA', year: '2019', role: 'UX designer', line: 'A new wellness service had to live inside the MySingtel app without disturbing what people already did there.', shape: 'phone',
    sheets: [S('stp-goal', 'Steps today', { fit: 'page' }), S('stp-day', 'Home, after joining')] },
  { code: 'FUI', title: 'FUI Interaction Library', org: 'Personal', year: '2026', role: 'Designer and maker', line: '65 web components for futuristic interfaces: dials, reticles and 3D machines, in seven themes.', shape: 'desktop',
    sheets: [S('fui-spine', 'Spine lock', { ground: '#0a0302' }), S('fui-eye', 'Bone gimbal eye', fill), S('fui-koi', 'Longfin koi', { ground: '#030708' })] },
  { code: 'REL', title: 'Cyber Reliquary', org: 'Personal', year: '2026', role: 'Artist', line: 'A sculpture that watches back. The Witness is an angel that folds its wings when you look at it, and keeps following your face.', shape: 'desktop',
    sheets: [S('rel-done', 'The finished sculpture', fill), S('rel-eye', 'The eye, being built', fill), S('rel-wings', 'The wings, drawn')] },
  { code: 'FRG', title: 'Forge', org: 'Personal', year: '2026', role: 'Maker', line: 'A tool for making creatures. I draw the parts, rules put them together, and I choose at every step.', shape: 'desktop',
    sheets: [S('frg-creature', 'A creature', fill), S('frg-sketch', 'Sketch', dark), S('frg-compose', 'Compose', dark)] },
  { code: 'BIK', title: 'Bike garage', org: 'Personal', year: '2026', role: 'Maker', line: 'A game about building a motorbike. Pick a frame, swap its parts, keep it under the weight limit, then race it on three circuits.', shape: 'desktop',
    sheets: [S('bik-garage', 'The garage', night), S('bik-circuit', 'Choosing a circuit', night), S('bik-race', 'The race', night)] },
];
