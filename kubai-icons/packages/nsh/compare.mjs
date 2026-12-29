// Compares what the crate draws on NSH canvases with the SVG of the same frame, in headless Chrome:
// every icon of every style, at rest and in its motion. NSH canvases follow the web's canvas, so
// the operations are replayed on one.
//
//   node packages/nsh/compare.mjs [--only line] [--keep folder] [--sheet]
//
// --sheet also saves a picture of the worst of each file: what is expected, what is drawn.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome } from '../../tools/chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = option('--only');
const kept = option('--keep');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-nsh-'));
const folder = kept ? path.resolve(kept) : path.join(work, 'pictures');

/** How far a spot of 3 × 3 pixels may be off, of 255. */
const LIMITS = { line: 45, duotone: 24, layered: 45 };

// Runs in the page.
async function compare(size, worstCount) {
  const rows = (await (await fetch('/data')).text()).trim().split('\n');
  const make = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    return canvas.getContext('2d', { willReadFrequently: true });
  };
  const outline = (ops) => {
    const path = new Path2D();
    for (const [name, ...numbers] of ops) path[name](...numbers);
    return path;
  };
  const paint = (context, value) => {
    if (typeof value === 'string') return value;
    // Linear { start: Point { x: Points(0.0), y: Points(1.0) }, end: … }
    const [x0, y0, x1, y1] = [...value.kind.matchAll(/[xy]: (?:Points\()?(-?[\d.e-]+)/g)].map((m) => Number(m[1]));
    const gradient = context.createLinearGradient(x0, y0, x1, y1);
    for (const [at, stop] of value.stops) gradient.addColorStop(at, stop);
    return gradient;
  };
  const draw = (calls) => {
    const context = make();
    for (const [name, ...v] of calls) {
      if (name === 'transform') context.setTransform(...v[0]);
      else if (name === 'path') context[v[0][0][0]](...v[0][0].slice(1));
      else if (name === 'fill' || name === 'clip') v.length ? context[name](outline(v[0]), v[1]) : context[name]();
      else if (name === 'stroke') context.stroke(outline(v[0]));
      else if (name === 'fillRect') context.fillRect(...v[0]);
      else if (name === 'dash') context.setLineDash(v[0]);
      else if (name === 'offset') [context.shadowOffsetX, context.shadowOffsetY] = v;
      else if (name === 'fillStyle' || name === 'strokeStyle') context[name] = paint(context, v[0]);
      else if (typeof context[name] === 'function') context[name](...v);
      else context[name] = v[0];
    }
    return context.canvas;
  };
  const replay = (target, layers) => {
    for (const [opacity, canvases] of layers) {
      const layer = make();
      for (const calls of canvases) layer.drawImage(draw(calls), 0, 0);
      target.globalAlpha = opacity;
      target.drawImage(layer.canvas, 0, 0);
      target.globalAlpha = 1;
    }
  };
  const white = (context) => {
    context.globalAlpha = 1;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, size, size);
  };
  const [expected, drawn] = [make(), make()];
  const results = [];
  const measure = async (row) => {
    const [name, svg, layers] = JSON.parse(row);
    const image = new Image();
    image.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    await image.decode();
    white(expected);
    expected.drawImage(image, 0, 0);
    white(drawn);
    replay(drawn, layers);
    const [a, b] = [expected, drawn].map((context) => context.getImageData(0, 0, size, size).data);
    let most = 0;
    for (let y = 1; y < size - 1; y += 2) {
      for (let x = 1; x < size - 1; x += 2) {
        for (let channel = 0; channel < 3; channel++) {
          let sum = 0;
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const at = ((y + i) * size + x + j) * 4 + channel;
              sum += a[at] - b[at];
            }
          }
          most = Math.max(most, Math.abs(sum) / 9);
        }
      }
    }
    return [name, most, row];
  };
  for (const row of rows) results.push(await measure(row));
  results.sort((a, b) => b[1] - a[1]);
  const columns = 6;
  const sheet = document.createElement('canvas');
  const shown = results.slice(0, worstCount);
  sheet.width = columns * (size * 2 + 16);
  sheet.height = Math.ceil(shown.length / columns) * (size + 18);
  const context = sheet.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, sheet.width, sheet.height);
  context.fillStyle = '#000';
  for (const [index, [name, most, row]] of shown.entries()) {
    await measure(row);
    const [x, y] = [(index % columns) * (size * 2 + 16), Math.floor(index / columns) * (size + 18)];
    context.drawImage(expected.canvas, x, y + 14);
    context.drawImage(drawn.canvas, x + size, y + 14);
    context.fillText(`${name} ${most.toFixed(1)}`, x + 4, y + 11);
  }
  await fetch('/done', { method: 'POST', body: JSON.stringify({ results: results.map(([name, most]) => [name, most]), sheet: sheet.toDataURL() }) });
}

/** Opens the page for one file, and waits for what it finds. */
function look(file) {
  return new Promise((resolve, reject) => {
    let chrome;
    const late = setTimeout(() => {
      chrome?.kill('SIGKILL');
      server.close();
      reject(new Error(`${path.basename(file)} took more than ten minutes`));
    }, 600_000);
    const server = http.createServer((request, response) => {
      if (request.url === '/data') {
        fs.createReadStream(file).pipe(response);
      } else if (request.url === '/done') {
        const chunks = [];
        request.on('data', (chunk) => chunks.push(chunk)).on('end', () => {
          response.end();
          server.close();
          clearTimeout(late);
          // Its profile is in use until it has ended.
          chrome.on('exit', () => resolve(JSON.parse(Buffer.concat(chunks))));
          chrome.kill('SIGKILL');
        });
      } else {
        response.setHeader('content-type', 'text/html');
        response.end(`<!doctype html><script>(${compare})(144, 36).catch((error) => fetch('/done', { method: 'POST', body: JSON.stringify({ error: String(error.stack) }) }))</script>`);
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const profile = fs.mkdtempSync(path.join(work, 'profile-'));
      chrome = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
      chrome.on('error', reject);
    });
  });
}

try {
  fs.mkdirSync(folder, { recursive: true });
  if (!args.includes('--drawn')) {
    execFileSync('cargo', ['test', '--release', '--lib', '--', '--ignored', '--exact', 'tests::pictures'], {
      cwd: here, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, KUBAI_PICTURES: folder }
    });
  }
  const files = fs.readdirSync(folder).filter((file) => file.endsWith('.jsonl') && (!only || file.startsWith(only)));
  let failed = false;
  // Two at a time.
  const queue = [...files];
  await Promise.all([0, 1].map(async () => {
    for (let file; (file = queue.shift());) {
      const name = file.slice(0, -'.jsonl'.length);
      const { results, sheet, error } = await look(path.join(folder, file));
      if (error) throw new Error(`${name}: ${error}`);
      const limit = LIMITS[name.split('-')[0]];
      const over = results.filter(([, most]) => most > limit);
      const at = (part) => results[Math.floor((results.length - 1) * part)][1].toFixed(1);
      console.log(`${name}: ${results.length} pictures, off by ${at(0.5)} in the middle, ${at(0.01)} at 99%, ${at(0)} at most; ${over.length} over ${limit}`);
      for (const [icon, most] of over.slice(0, 20)) console.log(`  ${icon}: ${most.toFixed(1)}`);
      if (args.includes('--sheet')) fs.writeFileSync(path.join(folder, `${name}.png`), Buffer.from(sheet.split(',')[1], 'base64'));
      failed ||= over.length > 0;
    }
  }));
  process.exitCode = failed ? 1 : 0;
} finally {
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
