import type { JSX } from 'solid-js';
import type { IconName } from 'kubai-icons/dynamic';
import type { KubaiIconProps } from './create.js';

export declare function DynamicIcon(
  props: KubaiIconProps & { name: IconName | (string & {}); fallback?: JSX.Element }
): JSX.Element;
