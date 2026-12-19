import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
import type { KubaiIconData } from 'kubai-icons';

export interface KubaiIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'color'> {
  /** Width and height in pixels. Default 24. */
  size?: number | string;
  /** Accent colour; defaults to the surrounding text colour (currentColor). */
  color?: string;
  /** 'color' (default) or 'soft': lifted fills, deeper outlines, deep marks. Line icons (kubai-icons-react/line): 'outline' (default), 'line-duo', 'fill' or 'solid-tint'. */
  variant?: 'color' | 'soft' | 'outline' | 'line-duo' | 'fill' | 'solid-tint';
  /** Line icons only: the stroke width, any width above 0. Default 2. */
  strokeWidth?: number;
  /** Ink of the badge, in every style: any CSS colour, or 'semantic' for its own colour (green add, red remove …). Default: black and white on layered icons, the icon's colour on two-tone and line icons. */
  badgeColor?: string | 'semantic';
  /** What plays the hover motion: the icon itself, a parent ([data-kubai-trigger] or the parent element), the closest interactive element ('auto'; state glyphs and icons inside [data-kubai-still] stay still), or nothing. */
  trigger?: 'hover' | 'parent' | 'auto' | 'none';
  /** Controlled hover: true plays the motion, false plays it back. */
  hover?: boolean;
  /** Controlled toggle state for tap icons such as bookmark. */
  active?: boolean;
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
  /** Accessible name; without it the icon is aria-hidden. */
  title?: string;
}
export type KubaiIconComponent = ForwardRefExoticComponent<KubaiIconProps & RefAttributes<SVGSVGElement>>;
export declare const KubaiIcon: ForwardRefExoticComponent<KubaiIconProps & { icon: KubaiIconData } & RefAttributes<SVGSVGElement>>;
export declare function createKubaiIcon(displayName: string, icon: KubaiIconData): KubaiIconComponent;
