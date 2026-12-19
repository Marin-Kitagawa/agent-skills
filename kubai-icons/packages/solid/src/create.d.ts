import type { Component, JSX } from 'solid-js';
import type { KubaiIconData, KubaiLineVariant, KubaiTrigger, KubaiVariant } from 'kubai-icons';

export interface KubaiIconProps extends Omit<
  JSX.IntrinsicElements['svg'],
  'children' | 'innerHTML' | 'innerText' | 'textContent' | 'color' | 'strokeWidth'
> {
  /** Width and height in pixels. Default 24. */
  size?: number | string;
  /** Accent colour. Defaults to currentColor. */
  color?: string;
  variant?: KubaiVariant | KubaiLineVariant;
  /** Badge ink: any CSS colour or 'semantic'. */
  badgeColor?: string;
  /** Line icons only: the stroke width, any width above 0. Default 2. */
  strokeWidth?: number;
  trigger?: KubaiTrigger;
  hover?: boolean;
  active?: boolean;
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
  /** Accessible name. */
  title?: string;
}

export type KubaiIconComponent = Component<KubaiIconProps>;
export declare const KubaiIcon: Component<KubaiIconProps & { icon: KubaiIconData }>;
export declare function createKubaiIcon(name: string, icon: KubaiIconData): KubaiIconComponent;
