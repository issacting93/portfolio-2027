<script>
  // The AROMA taxonomy on a <fui-dial>. The lit role is what a supporter is doing now; the
  // chords are where a human supporter goes next, from the paper's transition matrices.
  import { onDestroy } from 'svelte';
  import { roles, contexts } from './research.js';

  const N = roles.length, TURNS = 20;
  // Seeds for the run shown before anyone presses the button, one per context. Each changes role on
  // 12 of 19 turns, close to the paper's 62% for people supporting people.
  const OPENING = [47514, 261327, 213813];
  const labels = JSON.stringify(roles.map((r) => r.name));
  const orientations = ['Asking', 'Repeating back', 'Acknowledging', 'Advising'];

  let dial;
  let cx = $state(1);
  let role = $state(2);
  let playing = $state(false);
  let width = $state(800);
  let walk = $state(sampleWalk(contexts[1].next, seeded(OPENING[1])));
  let shown = $state(TURNS);
  let timer = 0;

  const context = $derived(contexts[cx]);
  const now = $derived(roles[role]);
  const next = $derived(
    context.next[role]?.map((p, i) => ({ p, i })).filter((d) => d.p >= .05 && d.i !== role).sort((a, b) => b.p - a.p) ?? []
  );
  const stay = $derived(context.next[role]?.[role] ?? 0);
  const switches = $derived(walk.filter((r, i) => i && r !== walk[i - 1]).length);

  // the score: one lane per role that has data, one column per turn
  const lanes = roles.map((r, i) => ({ ...r, i })).filter((r) => contexts[0].next[r.i]);
  const laneOf = (i) => lanes.findIndex((l) => l.i === i);
  const LANE = 24;
  const left = $derived(width < 520 ? 84 : 112);
  const x = (t) => left + 12 + (t * (width - left - 24)) / (TURNS - 1);
  const y = (r) => 14 + laneOf(r) * LANE;
  const trace = $derived(walk.slice(0, shown).map((r, t) => (t ? `H${x(t) - (x(1) - x(0)) / 2}V${y(r)}H${x(t)}` : `M${x(0)} ${y(r)}`)).join(''));

  function seeded(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
  function sampleWalk(matrix, rand) {
    const out = [0];
    while (out.length < TURNS) {
      const row = matrix[out.at(-1)];
      let r = rand() * row.reduce((a, b) => a + b, 0), i = 0;
      while (i < N - 1 && (r -= row[i]) >= 0) i++;
      while (!row[i]) i--; // rounding can overshoot onto a zero cell
      out.push(i);
    }
    return out;
  }

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // fui-dial redraws its ring on every change, so turn it here from the old angle by the short way round.
  function turnTo(i) {
    const from = role;
    role = i;
    if (dial) dial.index = i;
    if (from === i || still()) return;
    requestAnimationFrame(() => {
      const step = 360 / N, d = ((from - i + N * 1.5) % N) - N / 2;
      dial?.querySelector('.ring')?.animate(
        [{ transform: `rotate(${(-i - d) * step}deg)` }, { transform: `rotate(${-i * step}deg)` }],
        { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    });
  }
  function stop() { clearTimeout(timer); playing = false; }
  function pick(i) { stop(); shown = TURNS; turnTo(i); }
  function setContext(i) {
    stop();
    cx = i;
    walk = sampleWalk(contexts[i].next, seeded(OPENING[i]));
    shown = TURNS;
  }
  function play() {
    if (playing) { stop(); shown = TURNS; return; }
    walk = sampleWalk(context.next, Math.random);
    if (still()) { shown = TURNS; turnTo(walk.at(-1)); return; }
    playing = true;
    shown = 0;
    const tick = () => {
      turnTo(walk[shown]);
      shown += 1;
      if (shown < TURNS) timer = setTimeout(tick, 620);
      else playing = false;
    };
    tick();
  }
  onDestroy(() => clearTimeout(timer));

  // chord from the lit marker (always at the top) to the marker for role i
  const at = (i, r) => { const a = ((i - role) / N) * 2 * Math.PI - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const chord = (i) => { const [ex, ey] = at(i, 100); return `M0 -100Q0 0 ${ex} ${ey}`; };
  const pct = (p) => Math.round(p * 100) + '%';
</script>

<div class="instrument">
  <div class="contexts" role="group" aria-label="Kind of support">
    {#each contexts as c, i}
      <button aria-pressed={i === cx} onclick={() => setContext(i)}>{c.label}</button>
    {/each}
  </div>

  <div class="dial">
    <fui-dial bind:this={dial} count={N} index="2" {labels} onfui-select={(e) => pick(e.detail.index)}></fui-dial>
    <svg viewBox="-200 -200 400 400" aria-hidden="true">
      {#each next as n (n.i)}
        <path d={chord(n.i)} style:stroke-width={Math.max(1, n.p * 22)} />
      {/each}
      {#each next.filter((n) => n.p >= .1) as n (n.i)}
        {@const [tx, ty] = at(n.i, 80)}
        <text x={tx} y={ty + 4}>{pct(n.p)}</text>
      {/each}
    </svg>
  </div>

  <div class="readout">
    <p class="kind">{now.how}, {now.kind.toLowerCase()}</p>
    <h3>{now.name}</h3>
    <p class="does">{now.does}</p>
    <blockquote>“{now.quote}”</blockquote>
    <p class="next">
      {#if context.next[role]}
        Next turn, a human supporter {role === next[0]?.i || stay >= (next[0]?.p ?? 0) ? 'most often stays here' : `most often moves to ${roles[next[0].i].name}`}
        ({pct(Math.max(stay, next[0]?.p ?? 0))}){stay >= (next[0]?.p ?? 0) ? `, or moves to ${roles[next[0].i].name} (${pct(next[0].p)})` : `, or stays (${pct(stay)})`}.
      {:else}
        Under 1% of turns, so the paper leaves it out of its transition model.
      {/if}
    </p>

    <table>
      <caption>The eight Role States</caption>
      <thead><tr><td></td><th scope="col">Nurturant</th><th scope="col">Action-facilitating</th></tr></thead>
      <tbody>
        {#each orientations as o, r}
          <tr>
            <th scope="row">{o}</th>
            {#each [r * 2, r * 2 + 1] as i}
              <td><button aria-pressed={i === role} onclick={() => pick(i)}>{roles[i].name}</button></td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="score">
    <div class="bar">
      <button class="play" onclick={play}>{playing ? 'Stop' : 'Walk 20 turns'}</button>
      <p aria-live="polite">
        {#if playing}Turn {shown} of {TURNS}
        {:else}This run changed role on {switches} of {TURNS - 1} turns ({pct(switches / (TURNS - 1))}).{/if}
      </p>
    </div>
    <div bind:clientWidth={width}>
      <svg {width} height={lanes.length * LANE + 4} role="img" aria-label="Role at each of {TURNS} simulated turns: {walk.map((r) => roles[r].name).join(', ')}">
        {#each lanes as l}
          <text x="0" y={y(l.i) + 4} class:on={l.i === role}>{l.name}</text>
          <line x1={left} x2={width} y1={y(l.i)} y2={y(l.i)} />
        {/each}
        <path d={trace} />
        {#each walk.slice(0, shown) as r, t}
          <circle cx={x(t)} cy={y(r)} r="4" class:on={playing && t === shown - 1} />
        {/each}
      </svg>
    </div>
    <p class="note">A simulation, sampled from how human supporters moved between roles in the paper’s data ({context.source}). It is not a real conversation.</p>
  </div>
</div>

<style>
  .instrument { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: 28px clamp(28px, 5vw, 72px); align-items: center; }
  .contexts { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0 28px; border-bottom: 1px solid var(--fui-line); }
  button { font: 500 14px/1.2 var(--fui-font-mono); color: inherit; background: none; border: 0; padding: 0; cursor: pointer; min-height: 44px; }
  button:focus-visible { outline: 2px solid var(--fui-signal); outline-offset: 2px; }
  .contexts button { color: var(--fui-dim); border-bottom: 3px solid transparent; margin-bottom: -1px; }
  .contexts button:hover { color: var(--fui-ink); }
  .contexts button[aria-pressed='true'] { color: var(--fui-ink); border-color: var(--fui-signal); }

  .dial { position: relative; width: 100%; max-width: 600px; margin-inline: auto; --fui-dial-size: 100%; }
  .dial > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .dial path { fill: none; stroke: var(--fui-ink); opacity: .2; transition: stroke-width .3s; }
  .dial > svg text { font: 500 11px var(--fui-font-mono); text-anchor: middle; fill: var(--fui-ink); stroke: var(--fui-surface); stroke-width: 4; paint-order: stroke; }
  .dial :global(fui-dial text) { font-size: 11.5px; letter-spacing: 0; stroke: var(--fui-surface); stroke-width: 4; paint-order: stroke; }
  .dial :global(fui-dial .mk.on text) { font-weight: 500; }

  .kind { font: 400 14px/1.4 var(--fui-font-mono); color: var(--fui-dim); margin: 0; }
  h3 { font: 600 clamp(34px, 4.4vw, 56px)/1 var(--fui-font-display); margin: 6px 0 12px; }
  .does { margin: 0; }
  blockquote { font: italic 400 clamp(20px, 2vw, 25px)/1.35 var(--fui-font-aside); margin: 14px 0; min-height: 2.7em; }
  .next { font: 400 14px/1.55 var(--fui-font-mono); margin: 0 0 22px; min-height: 4.6em; }

  table { width: 100%; border-collapse: collapse; font: 400 13px/1.3 var(--fui-font-mono); }
  caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  th { font-weight: 400; color: var(--fui-dim); text-align: left; padding: 6px 10px 6px 0; }
  tr { border-bottom: 1px solid var(--fui-line); }
  tbody td { padding: 0; }
  tbody button { width: 100%; text-align: left; padding: 0 10px 0 0; }
  tbody button:hover { text-decoration: underline; text-underline-offset: 4px; }
  tbody button[aria-pressed='true'] { color: var(--fui-signal); }

  .score { grid-column: 1 / -1; }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 22px; margin-bottom: 14px; }
  .bar p { margin: 0; font: 400 14px/1.4 var(--fui-font-mono); }
  .play { background: var(--fui-ink); color: var(--fui-surface); padding: 0 20px; min-width: 11em; }
  .play:hover { background: var(--fui-signal); }
  .score svg { display: block; max-width: 100%; }
  .score line { stroke: var(--fui-line); }
  .score path { fill: none; stroke: var(--fui-ink); stroke-width: 1.5; }
  .score circle { fill: var(--fui-ink); stroke: var(--fui-surface); stroke-width: 2; }
  .score circle.on { fill: var(--fui-signal); }
  .score text { font: 400 13px var(--fui-font-mono); fill: var(--fui-dim); }
  .score text.on { fill: var(--fui-ink); }
  .note { font: 400 13px/1.5 var(--fui-font-mono); color: var(--fui-dim); margin: 12px 0 0; }

  @media (max-width: 860px) {
    .instrument { grid-template-columns: minmax(0, 1fr); }
    .contexts { gap: 0 20px; }
    .contexts button { font-size: 13px; }
    .dial :global(fui-dial text) { font-size: 13.5px; }
    .dial > svg text { font-size: 14px; }
    .score text { font-size: 12px; }
  }
</style>
