import type { IncomingMessage, ServerResponse } from 'node:http';

const ALLOWED_PATTERNS = [
  /^https:\/\/(music|www)\.youtube\.com\/youtubei\/v1\//,
  /^https:\/\/www\.youtube\.com\/api\/jnn\//,
  /^https:\/\/www\.youtube\.com\/(sw\.js_data|iframe_api)(\?|$)/,
];

const STRIPPED_HEADERS = new Set([
  'host',
  'origin',
  'referer',
  'cookie',
  'authorization',
  'x-goog-authuser',
  'x-goog-pageid',
  'x-origin',
  'content-length',
]);

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const payload =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : await readJsonBody(req);

    const targetUrl = typeof payload.url === 'string' ? payload.url : '';
    if (!ALLOWED_PATTERNS.some((re) => re.test(targetUrl))) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Forbidden target URL' }));
      return;
    }

    const method = typeof payload.method === 'string' ? payload.method : 'GET';
    const incomingHeaders =
      payload.headers && typeof payload.headers === 'object'
        ? (payload.headers as Record<string, string>)
        : {};

    const headers: Record<string, string> = {
      Origin: 'https://music.youtube.com',
      Referer: 'https://music.youtube.com/',
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    };

    for (const [k, v] of Object.entries(incomingHeaders)) {
      if (!STRIPPED_HEADERS.has(k.toLowerCase()) && typeof v === 'string') {
        headers[k] = v;
      }
    }

    let body: BodyInit | undefined;
    if (payload.body !== undefined) {
      body =
        payload.bodyEncoding === 'base64' && typeof payload.body === 'string'
          ? Buffer.from(payload.body, 'base64')
          : String(payload.body);
    }

    const upstream = await fetch(targetUrl, { method, headers, body });
    const responseHeaders: Record<string, string> = {};
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== 'content-encoding' && lower !== 'content-length' && lower !== 'transfer-encoding') {
        responseHeaders[key] = value;
      }
    });

    const contentType = upstream.headers.get('content-type') ?? '';
    const isText = /json|text|javascript|xml/.test(contentType);
    const responseBody = isText
      ? await upstream.text()
      : Buffer.from(await upstream.arrayBuffer()).toString('base64');

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        status: upstream.status,
        headers: responseHeaders,
        url: upstream.url,
        bodyEncoding: isText ? 'text' : 'base64',
        body: responseBody,
      }),
    );
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  }
}
