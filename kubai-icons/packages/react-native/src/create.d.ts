import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
import type { ColorValue, View, ViewProps } from 'react-native';
import type { Svg, SvgProps } from 'react-native-svg';
import type { KubaiIconData, KubaiLineVariant } from 'kubai-icons';

export interface KubaiIconProps extends Omit<SvgProps, 'ref' | 'color' | 'width' | 'height' | 'viewBox' | 'children' | 'fill' | 'stroke' | 'strokeWidth'> {
  /** Width and height. Default 24. */
  size?: number;
  /** The colour the icon is drawn in. Default black: React Native has no surrounding text colour to follow. */
  color?: ColorValue;
  /** Ink of the badge: any colour, or 'semantic' for its own colour (green add, red remove …). Default: the icon's colour, and black on layered icons. */
  badgeColor?: ColorValue | 'semantic';
  /** Two-tone and line icons: the light tone. Default: `color` mixed with white. */
  lightColor?: ColorValue;
  /** Plays the motion from your own state: in while it is true, and back when it turns false. A layered icon with two states, such as bookmark, changes to its other state instead. */
  active?: boolean;
  /** Plays the motion once each time this value changes, such as a count of unread messages. */
  trigger?: string | number | boolean | null;
  /** Whether a tap on the icon, or on the KubaiMotionArea round it, plays the motion. `active` and `trigger` take its place. Default true. */
  interactive?: boolean;
  /** What a screen reader says. Without it the icon is decoration, and is passed over. */
  accessibilityLabel?: string;
}
/** Layered icons are drawn in an <Svg> inside a <View>, which takes the other props and the ref. */
export interface KubaiLayeredIconProps extends Omit<ViewProps, 'children'>, Pick<KubaiIconProps, 'size' | 'color' | 'badgeColor' | 'active' | 'trigger' | 'interactive' | 'accessibilityLabel'> {
  /** 'color' (default) or 'soft': lifted fills, deeper outlines, deep marks. */
  variant?: 'color' | 'soft';
}
export interface KubaiLineIconProps extends KubaiIconProps {
  /** The stroke width on a 24-unit grid, any width above 0. Default 2. */
  strokeWidth?: number;
  /** 'outline' (default), 'line-duo', 'fill' or 'solid-tint'. */
  variant?: KubaiLineVariant;
  /** What the light tones of 'line-duo' and 'solid-tint' are mixed with. Default white. */
  background?: ColorValue;
}
export type KubaiIconComponent = ForwardRefExoticComponent<KubaiIconProps & RefAttributes<Svg>>;
export type KubaiLayeredIconComponent = ForwardRefExoticComponent<KubaiLayeredIconProps & RefAttributes<View>>;
export type KubaiLineIconComponent = ForwardRefExoticComponent<KubaiLineIconProps & RefAttributes<Svg>>;
/** Draws an icon from its data, such as one of `kubai-icons/line/icons/*`. */
export declare const KubaiIcon: ForwardRefExoticComponent<Omit<KubaiLineIconProps, 'variant'> & { icon: KubaiIconData; variant?: KubaiLineVariant | 'color' | 'soft' } & RefAttributes<Svg>>;
/** Makes a named component for one icon. */
export declare function createKubaiIcon(displayName: string, icon: KubaiIconData): ForwardRefExoticComponent<Omit<KubaiLineIconProps, 'variant'> & { variant?: KubaiLineVariant | 'color' | 'soft' } & RefAttributes<Svg>>;

export interface KubaiMotionAreaProps extends ViewProps {
  /** Whether the icons play. Turn it off with a disabled button. Default true. */
  enabled?: boolean;
  children?: ReactNode;
}
/** Plays the motion of the icons inside it when any part of it is tapped, such as a button with an icon and a label. */
export declare const KubaiMotionArea: ForwardRefExoticComponent<KubaiMotionAreaProps & RefAttributes<View>>;
