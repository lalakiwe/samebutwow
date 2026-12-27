// Local preview only. Serve byte ranges for scrubbing and the correct subtitle MIME type.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.vtt': 'text/vtt; charset=utf-8',
  '.mp4': 'video/mp4',
  '.zip': 'application/zip',
};
const origin = 'http://127.0.0.1:4173';
createServer(async (req, res) => {
  const fail = status => res.writeHead(status).end();
  if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
  try {
    let path = new URL(req.url, origin).pathname;
    if (path === '/compare.html') {
      const zh = new URL(req.url, origin).searchParams.get('lang') === 'zh';
      return res.writeHead(302, { Location: zh ? '/?lang=zh' : '/' }).end();
    }
    if (path.endsWith('/')) path += 'index.html';
    const type = types[extname(path)];
    if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(path)) return fail(404);
    const file = new URL('./public' + path, import.meta.url);
    const { size } = await stat(file);
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Accept-Ranges', 'bytes');
    let start = 0, end = size - 1;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      if (!range[1]) start = Math.max(0, size - Number(range[2]));
      else {
        start = Number(range[1]);
        if (range[2]) end = Math.min(end, Number(range[2]));
      }
      if (start > end) {
        res.setHeader('Content-Range', 'bytes */' + size);
        return fail(416);
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    }
    res.setHeader('Content-Length', end - start + 1);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file, {start, end});
    res.on('close', () => stream.destroy());
    stream.on('error', () => res.destroy()).pipe(res);
  } catch {
    fail(404);
  }
}).listen(4173, '127.0.0.1', () => console.log(origin + '/'));
