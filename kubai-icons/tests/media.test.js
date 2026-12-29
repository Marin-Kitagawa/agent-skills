import { describe, expect, it } from 'vitest';
import { onRequestGet } from '../functions/media/[[path]].js';

const FILM = new Uint8Array(1000).map((_, i) => i % 251);
/** A bucket with one film, which reads conditions from the request's headers as R2 does. */
const MEDIA = {
  async get(key, { onlyIf, range }) {
    if (key !== 'updates/film.mp4') return null;
    const film = { size: FILM.length, httpEtag: '"abc"', writeHttpMetadata() {} };
    if (onlyIf.get('If-None-Match') === film.httpEtag) return film;
    if (!range) return { ...film, body: FILM };
    if (range.suffix) return { ...film, body: FILM.slice(-range.suffix) };
    if (range.offset >= FILM.length) throw new Error('The requested range is not satisfiable');
    return { ...film, body: FILM.slice(range.offset, range.length && range.offset + range.length) };
  },
};
const get = (path, headers = {}) => onRequestGet({ request: new Request(`https://site.test/media/${path}`, { headers }), env: { MEDIA }, params: { path: path.split('/') } });

describe('/media/updates/<film>.mp4', () => {
  it('sends a whole film', async () => {
    const res = await get('updates/film.mp4');
    expect([res.status, res.headers.get('Content-Type'), res.headers.get('Accept-Ranges'), res.headers.get('Content-Length')]).toEqual([200, 'video/mp4', 'bytes', '1000']);
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(FILM);
  });

  it.each([
    ['bytes=0-1', 'bytes 0-1/1000', 2],
    ['bytes=900-', 'bytes 900-999/1000', 100],
    ['bytes=990-5000', 'bytes 990-999/1000', 10],
    ['bytes=-10', 'bytes 990-999/1000', 10],
  ])('sends the range %s', async (Range, contentRange, length) => {
    const res = await get('updates/film.mp4', { Range });
    expect([res.status, res.headers.get('Content-Range')]).toEqual([206, contentRange]);
    expect((await res.arrayBuffer()).byteLength).toBe(length);
  });

  it('refuses a range outside the film', async () => {
    expect((await get('updates/film.mp4', { Range: 'bytes=5000-' })).status).toBe(416);
  });

  it('answers 304 when the browser has the film', async () => {
    expect((await get('updates/film.mp4', { 'If-None-Match': '"abc"' })).status).toBe(304);
  });

  it('serves nothing else', async () => {
    for (const path of ['updates/missing.mp4', 'updates/notes.txt', 'other/film.mp4']) expect((await get(path)).status).toBe(404);
  });
});
