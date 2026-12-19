import { createResource, Show, splitProps } from 'solid-js';
import { isServer } from 'solid-js/web';
import { loadIcon } from 'kubai-icons/dynamic';
import { KubaiIcon } from './create.js';

export function DynamicIcon(props) {
  const [, attrs] = splitProps(props, ['name', 'fallback']);
  // The server renders the fallback, so the icon loads only in the browser.
  const [icon] = createResource(() => !isServer && props.name, (name) => loadIcon(name).catch(() => undefined));
  return (
    <Show
      when={!icon.loading && icon()}
      fallback={props.fallback ?? <svg width={props.size ?? 24} height={props.size ?? 24} aria-hidden="true" />}
    >
      <KubaiIcon {...attrs} icon={icon()} />
    </Show>
  );
}
