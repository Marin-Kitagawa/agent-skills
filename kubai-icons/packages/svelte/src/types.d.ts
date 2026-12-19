import type { Component } from 'svelte';
import type { SVGAttributes } from 'svelte/elements';
import type { KubaiIconData, KubaiSvgOptions, KubaiTrigger } from 'kubai-icons';

export type KubaiIconProps = Omit<SVGAttributes<SVGSVGElement>, 'children' | 'color'> &
  Pick<KubaiSvgOptions, 'size' | 'color' | 'variant' | 'badgeColor' | 'strokeWidth' | 'title'> & {
    trigger?: KubaiTrigger;
    hover?: boolean;
    active?: boolean;
    defaultActive?: boolean;
    onActiveChange?: (active: boolean) => void;
  };

export type KubaiIconComponent = Component<KubaiIconProps, {}, 'active'>;
export declare const KubaiIcon: Component<KubaiIconProps & { icon: KubaiIconData }, {}, 'active'>;
