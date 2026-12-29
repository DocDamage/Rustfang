// Photographs machines in the real game, today's look above the sculpt. Needs Chrome or Edge and nothing installed.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BROWSERS = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });

export function serve(root, entry = 'tools/machine-turnaround.html') {
  const page = join(root, entry);
  const source = readFileSync(page, 'utf8');
  // Redirect just the camera's import map. The public turnaround page keeps its CDN fallback.
  const local = join(root, 'node_modules/three');
  const html = existsSync(join(local, 'build/three.module.min.js'))
    ? source.replaceAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[^/]+\//g, '/node_modules/three/')
    : source;
  const server = createServer((request, response) => {
    const file = resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://x').pathname)}`);
    if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store' });
    if (file === page) response.end(html);
    else createReadStream(file).pipe(response);
  });
  return new Promise((done) => { server.listen(0, '127.0.0.1', () => done(server)); });
}

/** A browser window that can be told where to go and asked questions. */
export async function openBrowser() {
  const path = process.env.CHROME ?? BROWSERS.find(existsSync);
  if (!path) throw new Error('No Chrome or Edge found. Set CHROME to its path.');
  const profile = mkdtempSync(join(tmpdir(), 'rustfang-camera-'));
  const child = spawn(path, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--mute-audio', '--no-first-run', '--ignore-gpu-blocklist',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
    '--window-size=1400,1000', 'about:blank']);
  const address = await new Promise((done, fail) => {
    let text = '';
    child.stderr.on('data', (part) => {
      text += part;
      const found = text.match(/ws:\/\/\S+/);
      if (found) done(found[0]);
    });
    child.on('error', fail);
    child.on('exit', () => fail(new Error(`The browser closed: ${text.slice(-300)}`)));
  });
  const pages = await (await fetch(`http://${new URL(address).host}/json`)).json();
  const socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  const waiting = new Map();
  const heard = [];
  let count = 0;
  socket.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (id) { waiting.get(id)?.(error ? { error } : result); waiting.delete(id); return; }
    if (method === 'Runtime.exceptionThrown') {
      heard.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    }
    if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) {
      heard.push(params.args.map((arg) => arg.description ?? arg.value).join(' '));
    }
  };
  const send = (method, params = {}) => new Promise((done) => {
    waiting.set(++count, done);
    socket.send(JSON.stringify({ id: count, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  const ask = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const close = async () => {
    const gone = new Promise((done) => { child.removeAllListeners('exit'); child.on('exit', done); });
    await send('Browser.close');
    await Promise.race([gone, pause(5000)]);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  };
  return { send, ask, heard, close };
}

/** Opens a machine's page and returns its picture as a data address. */
async function take({ send, ask }, url, board) {
  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url });
  for (let i = 0; ; i++) {
    if (await ask('document.body?.dataset.ready === "yes"').catch(() => false)) break;
    if (i > 200) throw new Error('the page never finished loading');
    await pause(200);
  }
  return ask(`(async () => { ${board ? 'window.save = async () => {}; await board("x");' : ''}
    return document.querySelector('#plate').toDataURL('image/jpeg', 0.9); })()`);
}

/** Puts pictures under each other, each with its caption. */
const stack = (shots) => `(async () => {
  const list = ${JSON.stringify(shots)}, wide = 1500;
  const pics = await Promise.all(list.map(async ([label, src]) =>
    [label, await createImageBitmap(await (await fetch(src)).blob())]));
  const tall = pics.map(([, p]) => Math.round(p.height * wide / p.width)), page = document.createElement('canvas');
  page.width = wide; page.height = tall.reduce((a, b) => a + b + 40, 0);
  const c = page.getContext('2d'); let y = 0;
  pics.forEach(([label, p], i) => {
    c.fillStyle = '#221e28'; c.fillRect(0, y, wide, 40); c.fillStyle = '#fff0ce'; c.font = '700 22px Arial';
    c.fillText(label, 14, y + 28); c.drawImage(p, 0, y + 40, wide, tall[i]); y += tall[i] + 40;
  });
  return page.toDataURL('image/jpeg', 0.88);
})()`;

/** Writes ID.jpg (before and after) and ID-change.jpg (halfway between car and robot). Returns what went wrong. */
export async function photograph(root, folder, ids) {
  const server = await serve(root);
  let browser;
  const base = `http://127.0.0.1:${server.address().port}/tools/machine-turnaround.html`;
  const troubles = {};
  const keep = async (name, shots) => {
    const picture = await browser.ask(stack(shots));
    writeFileSync(join(folder, `${name}.jpg`), Buffer.from(picture.split(',')[1], 'base64'));
  };
  try {
    browser = await openBrowser();
    for (const id of ids) {
      const page = `${base}?id=${id.replace(/-alt$/, '')}${id.endsWith('-alt') ? '&alt' : ''}`;
      browser.heard.length = 0;
      try {
        const today = await take(browser, `${page}&sculpt=0`, true);
        const sculpt = await take(browser, page, true);
        await keep(id, [[`${id}: today`, today], [`${id}: sculpted`, sculpt]]);
        const change = await take(browser, `${page}&shown`);
        await keep(`${id}-change`, [[`${id}: changing from car to robot`, change]]);
        troubles[id] = [...new Set(browser.heard)].filter((text) => !/uninitialized|GPU stall/.test(text));
      } catch (error) {
        troubles[id] = [...browser.heard, error.message];
      }
    }
  } finally {
    server.close();
    server.closeAllConnections();
    await browser?.close();
  }
  return troubles;
}
