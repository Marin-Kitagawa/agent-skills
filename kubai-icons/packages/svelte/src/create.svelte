<script>
  import { untrack } from 'svelte';
  import { animate, badgeStyle, bindTrigger, lineIconMarkup, triggerHost, VARIANTS } from 'kubai-icons/runtime';

  let {
    icon, size = 24, color, variant, strokeWidth, badgeColor, title, trigger = 'hover',
    hover, active = $bindable(), defaultActive, onActiveChange, class: className, style = '', ...attrs
  } = $props();

  const id = $props.id();
  let svg = $state();
  let controller = $state.raw();
  let selected = $derived(active ?? defaultActive);
  let labelled = $derived(title || attrs['aria-label'] || attrs['aria-labelledby']);
  let markup = $derived((icon.style === 'line'
    ? lineIconMarkup(icon, { strokeWidth, variant })
    : icon.markup).replace(/__K__/g, id));
  let ink = $derived({
    ...(!icon.style && VARIANTS[variant]),
    ...(color && { color }),
    ...badgeStyle(icon, badgeColor)
  });

  $effect(() => {
    // Reattach after a line style change replaces the paths the controller animates.
    markup;
    const ctl = animate(svg, icon, { variant, state: untrack(() => selected ? { active: true } : {}) });
    controller = ctl;
    if (untrack(() => hover)) ctl.hover(true, true);
    const host = triggerHost(svg, icon, trigger);
    const off = host ? bindTrigger(host, ctl, icon, (next) => {
      // Like an input's value, an unbound active prop keeps the local toggle until the parent changes it.
      active = next;
      onActiveChange?.(next);
    }) : undefined;
    return () => { off?.(); ctl.destroy(); };
  });

  $effect(() => { if (hover !== undefined) controller?.hover(hover); });
  $effect(() => {
    if (selected !== undefined && controller && controller.active !== selected) controller.state({ active: selected });
  });
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox={icon.viewBox ?? '0 -3 31 31'}
  width={size} height={size} fill="none" overflow="visible"
  role={labelled ? 'img' : undefined} aria-hidden={labelled ? undefined : 'true'}
  {...attrs}
  bind:this={svg}
  class={['kubai-icon', icon.style && `kubai-${icon.style}`, `kubai-icon-${icon.name}`, className]}
  style={Object.entries(ink).map(([key, value]) => `${key}:${value};`).join('') + style}
>
  {#if title}<title>{title}</title>{/if}
  {@html markup}
</svg>
