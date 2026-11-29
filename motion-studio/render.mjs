// node render.mjs --fps 60 --dur 15 --sub 4
// Percorre o tempo, chama window.seek(t) e manda cada quadro para o ffmpeg.
// --sub = subquadros por quadro, misturados para dar motion blur.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';

const opt = (name, def) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? Number(process.argv[i + 1]) : def;
};
const FPS = opt('fps', 60), DUR = opt('dur', 15), SUB = opt('sub', 4);
const W = opt('w', 1080), H = opt('h', 1920);
mkdirSync('out', { recursive: true });

// Servidor local simples (módulos JS não carregam via file://)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const server = createServer(async (req, res) => {
  try {
    const p = join(process.cwd(), decodeURIComponent(req.url.split('?')[0]));
    const body = await readFile(p);
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const PORT = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://localhost:${PORT}/index.html`);
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => typeof window.seek === 'function');

const filter = `tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/${FPS}/TB`;
const ff = spawn('ffmpeg', [
  '-y', '-f', 'image2pipe', '-framerate', String(FPS * SUB), '-i', '-',
  '-vf', filter, '-r', String(FPS), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p',
  'out/silent.mp4',
], { stdio: ['pipe', 'inherit', 'inherit'] });

const steps = Math.round(DUR * FPS * SUB);
for (let i = 0; i < steps; i++) {
  await page.evaluate((t) => window.seek(t), i / (FPS * SUB));
  const png = await page.locator('#c').screenshot({ type: 'png' });
  if (!ff.stdin.write(png)) await new Promise((ok) => ff.stdin.once('drain', ok));
  if (i % (FPS * SUB) === 0) console.log(`segundo ${i / (FPS * SUB)} de ${DUR}`);
}
ff.stdin.end();
await new Promise((ok) => ff.on('close', ok));
await browser.close();
server.close();
console.log('Pronto: out/silent.mp4');
// Juntar com áudio:
// ffmpeg -i out/silent.mp4 -i out/audio.wav -c:v copy -c:a aac -b:a 192k -shortest out/final.mp4
