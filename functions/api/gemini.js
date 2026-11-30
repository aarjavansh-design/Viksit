const ALLOWED_MODELS = new Set([
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-2.5-flash-preview-tts'
]);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const keys = [
    context.env.GEMINI_API_KEY,
    context.env.GEMINI_API_KEY_2,
    context.env.GEMINI_API_KEY_3
  ].filter(k => typeof k === 'string' && k.trim().length > 10);

  if (!keys.length) {
    return new Response(JSON.stringify({ error: { message: 'No GEMINI_API_KEY configured in Cloudflare.' } }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
    });
  }

  let reqJson;
  try {
    reqJson = await context.request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: { message: 'Invalid JSON request body' } }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
    });
  }

  const model = ALLOWED_MODELS.has(reqJson.model) ? reqJson.model : 'gemini-3.5-flash-lite';
  const stream = Boolean(reqJson.stream);
  const endpoint = stream
    ? `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  // Rotate starting key so traffic spreads across configured keys, and fall back on 429/403
  const startIdx = Math.floor(Math.random() * keys.length);
  let lastUpstream = null;

  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[(startIdx + i) % keys.length].trim();
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(reqJson.body || {})
    });

    lastUpstream = upstream;
    if (upstream.ok || (upstream.status !== 429 && upstream.status !== 403)) {
      const headers = new Headers(CORS_HEADERS);
      headers.set('Content-Type', upstream.headers.get('Content-Type') || (stream ? 'text/event-stream' : 'application/json'));
      headers.set('Cache-Control', 'no-cache');
      return new Response(upstream.body, { status: upstream.status, headers });
    }
  }

  const headers = new Headers(CORS_HEADERS);
  headers.set('Content-Type', lastUpstream.headers.get('Content-Type') || 'application/json');
  return new Response(lastUpstream.body, { status: lastUpstream.status, headers });
}
