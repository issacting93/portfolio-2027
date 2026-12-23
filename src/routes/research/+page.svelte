<script>
  import records from 'fui-interaction-library/records/all.json';
  import { base } from '$app/paths';
  import RoleDial from '$lib/RoleDial.svelte';
  import { intro, aroma, odds, switching, profiles, steering, projects, govtech } from '$lib/research.js';

  // Other research records, straight from the library so each fact is edited once.
  const others = records.filter((r) => r.cat === 'Research' && r.tier === 'secondary');

  // odds ratios on a log scale from 0.05 to 2
  const LO = Math.log(.05), HI = Math.log(2);
  const pos = (v) => ((Math.log(v) - LO) / (HI - LO)) * 100 + '%';

  let copied = $state('');
  async function copy() {
    try { await navigator.clipboard.writeText(aroma.bibtex); copied = 'Copied'; }
    catch { copied = 'Copy failed. Select the text below.'; }
    setTimeout(() => (copied = ''), 2500);
  }
</script>

<svelte:head>
  <title>Research — Issac Ting</title>
  <meta name="description" content={intro.text}>
  <meta property="og:title" content="Research — Issac Ting">
  <meta property="og:description" content={intro.text}>
</svelte:head>

<div class="page">
  <header>
    <nav aria-label="Site"><a href="{base}/">Issac Ting</a><a href="{base}/research" aria-current="page">Research</a></nav>
    <fui-tick-row count="121" major="10"></fui-tick-row>
    <div class="intro">
      <h1>{intro.title}</h1>
      <div><p>{intro.text}</p><p class="small">{intro.status}</p></div>
    </div>
  </header>

  <main>
    <article id="aroma">
      <div class="lead">
        <div>
          <fui-tag signal>New preprint</fui-tag>
          <h2 class="name">AROMA</h2>
          <p class="sub">{aroma.title}</p>
        </div>
        <div>
          <p>Chatbots are given one support role and end up playing another. We coded 99,872 supporter turns from 7,515 conversations, between people, between people and AI, and between AIs. The result is eight Role States that describe what a supporter is actually doing, turn by turn.</p>
          <p class="small">{aroma.authors.join(', ')}. arXiv, November 2026.</p>
          <p class="links"><a class="solid" href={aroma.abs}>Read on arXiv</a><a href={aroma.pdf}>PDF</a></p>
        </div>
      </div>

      <RoleDial />

      <div class="findings">
        <section>
          <h3>AI rarely says back what it heard</h3>
          <p>The odds of an AI supporter reflecting someone’s own words are about a tenth of a human’s. It validates less, too. What it does instead is ask.</p>
          <figure>
            <figcaption>Odds of each role, AI against human supporters</figcaption>
            <div class="odds">
              <div class="row axis" aria-hidden="true"><span></span><div class="track"><i style:left={pos(.1)}>0.1×</i><i style:left={pos(1)}>same as people</i></div><span></span></div>
              {#each odds as o}
                <div class="row">
                  <span>{o.role}</span>
                  <div class="track">
                    <b class="one" style:left={pos(1)}></b>
                    <b class="ci" style:left={pos(o.lo)} style:right="calc(100% - {pos(o.hi)})"></b>
                    <b class="dot" class:hot={o.role === 'Reflecting'} class:ns={o.ns} style:left={pos(o.or)}></b>
                  </div>
                  <span class="val">{o.or.toFixed(2)}×</span>
                </div>
              {/each}
            </div>
            <p class="note">Log scale. Bars are 95% intervals. Exploring is the reference role. The hollow dot is not a significant difference.</p>
          </figure>
        </section>

        <section>
          <h3>And it stays in the role it is in</h3>
          <p>People supporting people change role on most turns. An AI talking with a person changes on about a third, so it holds the same behaviour for long stretches.</p>
          <figure>
            <figcaption>Consecutive turns where the supporter changes role</figcaption>
            {#each switching as s}
              <div class="meter"><span>{s.who}</span><span class="val">{s.pct}%</span><div><b class:hot={s.hot} style:width="{s.pct}%"></b></div></div>
            {/each}
          </figure>
        </section>

        <section class="wide">
          <h3>Each kind of support has its own mix</h3>
          <p>The same roles describe all three settings, in different proportions. Counsellors explore, motivational interviewers reflect nearly as often as they ask, and peers affirm first.</p>
          <figure class="three">
            <figcaption>Three most common roles, human supporters</figcaption>
            {#each profiles as p}
              <div>
                <h4>{p.context}</h4>
                {#each p.top as [name, v]}
                  <div class="meter"><span>{name}</span><span class="val">{v}%</span><div><b style:width="{v * 2}%"></b></div></div>
                {/each}
              </div>
            {/each}
          </figure>
        </section>

        <section class="wide">
          <h3>Steering each turn brings it closer</h3>
          <p>Before every reply, we sampled the role a human would likely take next and asked the model to take it. Its mix of roles landed 70–85% closer to the human one than with an ordinary prompt.</p>
          <figure class="three">
            <figcaption>Distance from human role profiles, lower is closer</figcaption>
            {#each steering as s}
              <div>
                <h4>{s.context}</h4>
                <div class="meter"><span>Ordinary prompt</span><span class="val">{s.before.toFixed(3)}</span><div><b style:width="{(s.before / .35) * 100}%"></b></div></div>
                <div class="meter"><span>Steered</span><span class="val">{s.after.toFixed(3)}</span><div><b class="hot" style:width="{(s.after / .35) * 100}%"></b></div></div>
              </div>
            {/each}
            <p class="note">Jensen–Shannon divergence over 270 simulated conversations. The effect weakens late in a conversation, and matching human roles has not yet been shown to help the person seeking support.</p>
          </figure>
        </section>
      </div>

      <details class="cite">
        <summary>Cite this paper</summary>
        <button onclick={copy}>{copied || 'Copy BibTeX'}</button>
        <pre>{aroma.bibtex}</pre>
      </details>
    </article>

    <section class="work" aria-labelledby="work">
      <h2 id="work">More research</h2>
      {#each projects as p}
        <article>
          <fui-bracket><img src="{base}/media/research/{p.img}" alt={p.alt} loading="lazy"></fui-bracket>
          <div>
            <h3>{p.title}</h3>
            <p class="small">{p.where}</p>
            <p>{p.line}</p>
            <details><summary>How it works</summary><p>{p.more}</p><p class="small">{p.methods.join(', ')}</p></details>
            {#if p.links}<p class="links">{#each p.links as [label, href]}<a {href}>{label}</a>{/each}</p>{/if}
          </div>
        </article>
      {/each}
    </section>

    <section class="gov" aria-labelledby="gov">
      <div class="lead">
        <div><h2 id="gov">AI-powered career systems, at national scale</h2><p class="small">{govtech.meta}</p></div>
        <p>{govtech.summary}</p>
      </div>
      <div class="stats">
        {#each govtech.stats as [value, label]}<fui-proof-tile kind="stat" {value} {label}></fui-proof-tile>{/each}
      </div>
      <div class="threads">
        {#each govtech.threads as [title, text]}<div><h3>{title}</h3><p>{text}</p></div>{/each}
      </div>
      <div class="evidence">
        <fui-bracket><img src="{base}/media/research/dashboard.jpg" alt="Industry Occupation Insights dashboard with modules on the left and an industry trends chart" loading="lazy"></fui-bracket>
        <figure>
          <figcaption>Satisfaction before and after</figcaption>
          {#each govtech.recovery as [name, before, after]}
            <div class="pair">
              <h4>{name}</h4>
              <div class="meter"><span>Before</span><span class="val">{before.toFixed(1)}%</span><div><b style:width="{before}%"></b></div></div>
              <div class="meter"><span>After</span><span class="val">{after.toFixed(1)}%</span><div><b class="hot" style:width="{after}%"></b></div></div>
            </div>
          {/each}
        </figure>
      </div>
    </section>

    <section class="others" aria-labelledby="others">
      <h2 id="others">Also</h2>
      <ul>
        {#each others as r}
          <li>
            <h3>{#if r.url}<a href={r.url}>{r.title}</a>{:else}{r.title}{/if}</h3>
            <p>{r.line}</p>
            <p class="small">{r.org}, {r.year}</p>
          </li>
        {/each}
      </ul>
    </section>
  </main>

  <footer><fui-tick-row count="121" major="10"></fui-tick-row><p><a href="{base}/">Back to all projects</a></p></footer>
</div>

<style>
  .page { max-width: 1240px; margin-inline: auto; padding: 0 clamp(18px, 4vw, 48px) 48px; font: 400 18px/1.55 var(--fui-font-aside); color: var(--fui-ink); overflow-wrap: break-word; }
  .page :global(*) { box-sizing: border-box; }
  .page :global(:is(h1, h2, h3, h4)) { text-wrap: balance; }
  a { color: inherit; text-underline-offset: 4px; }
  a:hover { color: var(--fui-signal); }
  a:focus-visible, button:focus-visible, summary:focus-visible { outline: 2px solid var(--fui-signal); outline-offset: 3px; }
  p { margin: 0 0 14px; max-width: 62ch; }
  h2 { font: 600 clamp(30px, 3.6vw, 46px)/1.08 var(--fui-font-display); margin: 0 0 14px; }
  h3 { font: 600 24px/1.2 var(--fui-font-display); margin: 0 0 10px; }
  h4 { font: 500 14px/1.4 var(--fui-font-mono); margin: 0 0 8px; }
  .small { font: 400 14px/1.6 var(--fui-font-mono); color: var(--fui-dim); }

  nav { display: flex; justify-content: space-between; font: 500 14px var(--fui-font-mono); }
  nav a { display: flex; align-items: center; min-height: 52px; text-decoration: none; }
  nav [aria-current] { text-decoration: underline; text-decoration-color: var(--fui-signal); text-decoration-thickness: 2px; }
  header fui-tick-row, footer fui-tick-row { --fui-tick-height: 10px; }
  .intro, .lead { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: 12px clamp(28px, 5vw, 72px); align-items: end; }
  .intro { padding: clamp(28px, 4vw, 52px) 0; }
  .intro p:last-child { margin: 0; }
  h1 { font: 600 clamp(38px, 5.6vw, 72px)/1 var(--fui-font-display); letter-spacing: -.01em; margin: 0; }

  #aroma { border-top: 3px solid var(--fui-ink); padding-top: 28px; }
  #aroma .lead { align-items: start; margin-bottom: 20px; }
  .name { font-size: clamp(56px, 9vw, 120px); line-height: .9; margin: 16px 0 10px; }
  .sub { font: italic 400 clamp(20px, 2.1vw, 26px)/1.3 var(--fui-font-aside); max-width: 24em; }
  .links { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0 0; }
  .links a, .cite button { font: 500 14px/1 var(--fui-font-mono); display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border: 1px solid var(--fui-ink); text-decoration: none; background: none; color: var(--fui-ink); cursor: pointer; }
  .links a:hover, .cite button:hover { border-color: var(--fui-signal); color: var(--fui-signal); }
  .links a.solid { background: var(--fui-ink); color: var(--fui-surface); }
  .links a.solid:hover { background: var(--fui-signal); color: var(--fui-surface); }

  .findings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 56px clamp(28px, 5vw, 72px); margin-top: 72px; padding-top: 40px; border-top: 1px solid var(--fui-line); }
  .findings h3 { font-size: clamp(24px, 2.4vw, 32px); }
  figure { margin: 22px 0 0; font: 400 14px/1.4 var(--fui-font-mono); }
  figcaption { color: var(--fui-dim); margin-bottom: 14px; }
  .note { font: 400 13px/1.55 var(--fui-font-mono); color: var(--fui-dim); margin: 14px 0 0; }
  .val { font-weight: 500; text-align: right; font-variant-numeric: tabular-nums; }

  .row { display: grid; grid-template-columns: 6.2em minmax(0, 1fr) 3.6em; gap: 12px; align-items: center; height: 34px; }
  .track { position: relative; height: 100%; }
  .track::before { content: ''; position: absolute; inset: 50% 0 auto; border-top: 1px solid var(--fui-line); }
  .axis { height: 22px; color: var(--fui-dim); font-size: 13px; }
  .axis .track::before { display: none; }
  .axis i { position: absolute; transform: translateX(-50%); font-style: normal; white-space: nowrap; }
  .track b { position: absolute; }
  .one { top: 0; bottom: 0; border-left: 1px solid var(--fui-ink); }
  .ci { top: calc(50% - 1px); height: 2px; background: var(--fui-ink); }
  .dot { top: 50%; width: 12px; height: 12px; margin: -6px; border-radius: 50%; background: var(--fui-ink); box-shadow: 0 0 0 2px var(--fui-surface); }
  .dot.hot { background: var(--fui-signal); }
  .dot.ns { background: var(--fui-surface); border: 2px solid var(--fui-ink); }

  .meter { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 3px 12px; margin-bottom: 12px; }
  .meter div { grid-column: 1 / -1; height: 8px; background: var(--fui-panel); }
  .meter b { display: block; height: 100%; background: var(--fui-ink); border-radius: 0 4px 4px 0; }
  .meter b.hot { background: var(--fui-signal); }
  .wide { grid-column: 1 / -1; }
  .three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 clamp(24px, 3vw, 44px); }
  .three figcaption, .three .note { grid-column: 1 / -1; }
  .pair { margin-bottom: 20px; }

  .cite { margin-top: 48px; }
  summary { font: 500 14px var(--fui-font-mono); cursor: pointer; padding: 12px 0; width: fit-content; }
  summary:hover { color: var(--fui-signal); }
  pre { font: 400 13px/1.6 var(--fui-font-mono); overflow-x: auto; padding: 16px; background: var(--fui-panel); margin: 14px 0 0; }

  .work, .gov, .others { margin-top: 88px; border-top: 3px solid var(--fui-ink); padding-top: 28px; }
  .work { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 56px clamp(28px, 5vw, 72px); }
  .work h2 { grid-column: 1 / -1; margin-bottom: -24px; }
  .work article > div { margin-top: 20px; }
  .work .small { margin-bottom: 8px; }
  .work details p { margin-bottom: 8px; }
  .work .links { margin-top: 8px; }
  fui-bracket { padding: 10px; }
  img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; object-position: left top; filter: grayscale(1) contrast(1.05); transition: filter .3s; }
  fui-bracket:hover img { filter: none; }

  .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 28px 0 44px; }
  .stats :global(fui-proof-tile .k) { font-size: 13px; letter-spacing: 0; text-transform: none; }
  .threads { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px clamp(24px, 3vw, 44px); }
  .evidence { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 32px clamp(28px, 5vw, 72px); align-items: center; margin-top: 36px; }
  .evidence figure { margin: 0; }

  .others ul { list-style: none; margin: 0; padding: 0; }
  .others li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, .8fr); gap: 6px 28px; align-items: baseline; padding: 18px 0; border-top: 1px solid var(--fui-line); }
  .others :is(h3, p) { margin: 0; }
  .others h3 { font-size: 20px; }
  footer { margin-top: 72px; }
  footer p { font: 500 14px var(--fui-font-mono); margin: 0; padding: 18px 0; }

  @media (max-width: 860px) {
    .page { font-size: 17px; }
    .intro, .lead, .findings, .work, .threads, .evidence { grid-template-columns: minmax(0, 1fr); }
    .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .others li { grid-template-columns: minmax(0, 1fr); }
    .work, .gov, .others { margin-top: 64px; }
  }
  @media (max-width: 520px) {
    .three { grid-template-columns: minmax(0, 1fr); gap: 18px; }
    .three figcaption { margin: 0; }
  }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } }
</style>
