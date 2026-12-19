import { createEffect, createMemo, createUniqueId, on, onCleanup, splitProps } from 'solid-js';
import { animate, bindTrigger, badgeStyle, lineIconMarkup, triggerHost, VARIANTS } from 'kubai-icons/runtime';

const VIEWBOX = '0 -3 31 31';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function watch(read, apply) {
  createEffect(on(read, (value) => {
    const cleanup = apply(value);
    if (cleanup) onCleanup(cleanup);
  }));
}

export function KubaiIcon(props) {
  const [, attrs] = splitProps(props, [
    'icon', 'size', 'color', 'variant', 'badgeColor', 'strokeWidth', 'trigger',
    'hover', 'active', 'defaultActive', 'onActiveChange', 'title', 'class', 'classList',
    'style', 'ref', 'children', 'innerHTML', 'textContent', 'innerText'
  ]);
  // The server and the hydrating client produce the same id, so mask references survive hydration.
  const id = 'k' + createUniqueId();
  const size = () => props.size ?? 24;
  const labelled = () => Boolean(props.title || props['aria-label'] || props['aria-labelledby']);
  const html = createMemo(() => {
    const icon = props.icon;
    const markup = icon.style === 'line'
      ? lineIconMarkup(icon, { strokeWidth: props.strokeWidth, variant: props.variant })
      : icon.markup;
    return (props.title ? `<title>${esc(props.title)}</title>` : '') + markup.replace(/__K__/g, id);
  });
  const classes = () => {
    const { name, style } = props.icon;
    const kind = style === 'duotone' ? ' kubai-duotone' : style === 'line' ? ' kubai-line' : '';
    const listed = Object.entries(props.classList ?? {}).filter(([, on]) => on).map(([n]) => n);
    return [`kubai-icon${kind} kubai-icon-${name}`, props.class, ...listed].filter(Boolean).join(' ');
  };
  const styles = () => {
    const { icon, color, variant, badgeColor, style } = props;
    const ink = {
      ...(!icon.style && VARIANTS[variant]),
      ...(color ? { color } : {}),
      ...badgeStyle(icon, badgeColor)
    };
    return typeof style === 'string'
      ? Object.entries(ink).map(([key, value]) => `${key}:${value};`).join('') + style
      : { ...ink, ...style };
  };

  let svg, controller;
  watch(
    () => [props.icon, html(), props.variant, props.trigger ?? 'hover'],
    ([icon, , variant, trigger]) => {
      if (!svg) return;
      const active = props.active ?? props.defaultActive;
      const ctl = controller = animate(svg, icon, { state: active ? { active: true } : {}, variant });
      if (props.hover !== undefined) ctl.hover(props.hover, true);
      const host = triggerHost(svg, icon, trigger);
      const unbind = host
        ? bindTrigger(host, ctl, icon, (next) => {
          if (props.active === undefined) ctl.state({ active: next });
          props.onActiveChange?.(next);
        })
        : undefined;
      return () => {
        unbind?.();
        ctl.destroy();
        controller = undefined;
      };
    }
  );
  watch(() => props.hover, (hover) => {
    if (hover !== undefined) controller?.hover(hover);
  });
  watch(() => props.active, (active) => {
    if (active !== undefined && controller && controller.active !== active) controller.state({ active });
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={props.icon.viewBox || VIEWBOX}
      width={size()}
      height={size()}
      fill="none"
      overflow="visible"
      role={labelled() ? 'img' : undefined}
      aria-hidden={labelled() ? undefined : 'true'}
      {...attrs}
      ref={(el) => {
        svg = el;
        if (typeof props.ref === 'function') props.ref(el);
      }}
      class={classes()}
      style={styles()}
      innerHTML={html()}
    />
  );
}

export function createKubaiIcon(name, icon) {
  const Component = (props) => <KubaiIcon {...props} icon={icon} />;
  return Object.defineProperty(Component, 'name', { value: name });
}
