// GET /media/updates/<film>.mp4
// The films of the updates page, read from the R2 bucket bound as MEDIA: they are too large for the
// repository. Answers range requests, which players need to seek and Safari needs to play at all.
const PATH = /^updates\/[a-z0-9]+(?:-[a-z0-9]+)*\.mp4$/;
const HEADERS = { 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };

/** One range of a request as R2 takes it, or undefined for the whole film. */
function rangeOf(header) {
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(header ?? '') ?? [];
  if (!from && !to) return undefined;
  if (!from) return { suffix: Number(to) };
  if (to && Number(to) < Number(from)) return undefined;
  return to ? { offset: Number(from), length: Number(to) - Number(from) + 1 } : { offset: Number(from) };
}

const fail = (status, message) => new Response(`${message}\n`, { status, headers: { ...HEADERS, 'Content-Type': 'text/plain; charset=utf-8' } });

export async function onRequestGet({ request, env, params }) {
  const key = [params.path ?? []].flat().join('/');
  if (!PATH.test(key)) return fail(404, 'Not found');
  const range = rangeOf(request.headers.get('Range'));
  let film;
  try {
    film = await env.MEDIA.get(key, { onlyIf: request.headers, range });
  } catch (error) {
    // R2 throws on a range that lies outside the file.
    if (range) return fail(416, 'Range not satisfiable');
    throw error;
  }
  if (!film) return fail(404, 'Not found');
  const headers = new Headers(HEADERS);
  film.writeHttpMetadata(headers);
  headers.set('Content-Type', 'video/mp4');
  headers.set('Cache-Control', 'public, max-age=604800');
  headers.set('ETag', film.httpEtag);
  // Without a body, a condition in the request did not hold: the browser's copy is current.
  if (!film.body) return new Response(null, { status: 304, headers });
  if (!range) {
    headers.set('Content-Length', String(film.size));
    return new Response(film.body, { headers });
  }
  const start = range.suffix === undefined ? range.offset : Math.max(film.size - range.suffix, 0);
  const length = Math.min(range.length ?? film.size, film.size - start);
  if (length <= 0) return fail(416, 'Range not satisfiable');
  headers.set('Content-Length', String(length));
  headers.set('Content-Range', `bytes ${start}-${start + length - 1}/${film.size}`);
  return new Response(film.body, { status: 206, headers });
}
