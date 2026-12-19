<script>
  import { onMount } from 'svelte';
  import { loadIcon } from 'kubai-icons/dynamic';
  import KubaiIcon from './create.svelte';

  let { name, size = 24, ...attrs } = $props();
  const mounted = new Promise((resolve) => onMount(() => resolve()));

  function loadWhenMounted(name) {
    return mounted.then(() => loadIcon(name));
  }
</script>

{#snippet placeholder()}
  <svg width={size} height={size} aria-hidden="true"></svg>
{/snippet}

{#await loadWhenMounted(name)}
  {@render placeholder()}
{:then icon}
  <KubaiIcon {...attrs} {size} {icon} />
{:catch}
  {@render placeholder()}
{/await}
