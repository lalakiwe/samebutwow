export default {
  async fetch(request, env) {
    const range = request.method === 'GET' && /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') ?? '');
    if (!range || (!range[1] && !range[2])) return env.ASSETS.fetch(request);

    // Static Assets serves the full video to the Worker, which returns only the requested bytes.
    const upstream = new Request(request);
    upstream.headers.delete('Range');
    upstream.headers.delete('If-Range');
    const asset = await env.ASSETS.fetch(upstream);
    if (asset.status !== 200 || !asset.body) return asset;

    const ifRange = request.headers.get('If-Range');
    if (ifRange && ifRange !== asset.headers.get('ETag') && ifRange !== asset.headers.get('Last-Modified')) {
      return asset;
    }

    // The assets binding can omit Content-Length. Static assets are bounded to 25 MiB each.
    const bytes = new Uint8Array(await asset.arrayBuffer());
    const size = bytes.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    if (start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }

    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
  },
};
