# portfolio-2027

SvelteKit (static) on top of [FUI Interaction Library](https://github.com/issacting93/FUI_Interaction_Library).

- `npm install && npm run dev`. `sync:fui` copies the library's records and assets into `static/fui/`.
- Home page is one element: `<fui-hybrid src="/fui/records/all.json">`. Six hero projects, eight in the ladder.
- Theme is `ink`; switch with `setTheme('night' | 'sodium')`.
- Components are custom elements, so SSR is off (`src/routes/+layout.js`).

## Moving from portfolio-2026 (SvelteKit + Sanity)

| 2026 | 2027 |
|---|---|
| `/` Design, `/research` | `/` hybrid home; `/research` built, facts in `src/lib/research.js` |
| Sanity case studies via `UnifiedCaseStudyRenderer` | keep Sanity; add `/projects/[code]` reading the record's `code` |
| `src/styles/design-system.css` | FUI tokens (`--fui-*`); map any leftovers in one file |
| `/cyber-reliquary`, `/experiments`, `/reading` | bring over as routes once case-study pages exist |

Project facts live in the library's `records/*.json` for now; move them to Sanity when the schema is settled.
