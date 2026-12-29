// Rust's keywords, and the function each style's module has beside its icons.
const RESERVED = new Set('paint abstract as async await become box break const continue crate do dyn else enum extern false final fn for gen if impl in let loop macro match mod move mut override priv pub ref return self static struct super trait true try type typeof union unsafe unsized use virtual where while yield'.split(' '));

/** The function of an icon: alarm-clock → alarm_clock. */
export function rustName(name) {
  const snake = name.replaceAll('-', '_').replace(/^\d/, '_$&');
  return RESERVED.has(snake) ? snake + '_' : snake;
}
