// What the site's search asks of the icon browser when that is the page on show: an icon to open there,
// in one of its styles. On any other page the result is a link.
import type { IconStyle } from "./icons";

export type BrowseRequest = { style: IconStyle; icon: string };

const EVENT = "kubai:browse";
export const requestBrowse = (request: BrowseRequest) => { window.dispatchEvent(new CustomEvent(EVENT, { detail: request })); };
/** Calls back for each request; returns the function that stops listening. */
export function onBrowseRequest(listener: (request: BrowseRequest) => void) {
  const on = (e: Event) => listener((e as CustomEvent<BrowseRequest>).detail);
  window.addEventListener(EVENT, on);
  return () => window.removeEventListener(EVENT, on);
}
