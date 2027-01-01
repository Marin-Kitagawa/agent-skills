// The little of React Native that kubai-icons-react-native uses, for tests that run in Node.
import { createElement, forwardRef } from 'react';

const NAMED = { black: 0xff000000, white: 0xffffffff, tomato: 0xffff6347 };
/** A colour as 0xAARRGGBB, as on a device; an object (PlatformColor) stays as it is. */
export function processColor(color) {
  if (typeof color === 'object') return color;
  if (color in NAMED) return NAMED[color];
  let h = /^#([0-9a-f]{3,8})$/i.exec(color)?.[1];
  if (!h) return undefined;
  if (h.length < 6) h = [...h].map((c) => c + c).join('');
  return parseInt((h.slice(6) || 'ff') + h.slice(0, 6), 16);
}
export const Platform = { OS: 'ios' };
export const motion = { reduced: false, listeners: new Set() };
export const AccessibilityInfo = {
  isReduceMotionEnabled: async () => motion.reduced,
  addEventListener: (_, f) => { motion.listeners.add(f); return { remove: () => motion.listeners.delete(f) }; }
};
/** The props of the last render of every host view, by testID. */
export const seen = {};
export const View = forwardRef(function View({ children, testID, ...props }, ref) {
  seen[testID] = props;
  return createElement('div', { ref, 'data-testid': testID }, children);
});
