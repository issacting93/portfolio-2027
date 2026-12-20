<script>
  import { onMount } from 'svelte';
  import 'fui-interaction-library/tokens.css';
  import 'fui-interaction-library/themes/all.css';
  onMount(async () => {
    const fui = await import('fui-interaction-library');
    fui.setTheme('ink');
  });
</script>

<slot />

<style>
  :global(html, body) { margin: 0; background: var(--fui-surface); color: var(--fui-ink); }
</style>
