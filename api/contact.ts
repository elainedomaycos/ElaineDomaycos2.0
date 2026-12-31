const CONTACT_RECIPIENT = 'edomaycos@gmail.com';
const MAX_BODY_BYTES = 8_192;

function jsonResponse(body: Record<string, boolean | string>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'method_not_allowed' }, 405);
    }

    const origin = request.headers.get('origin');
    if (origin) {
      try {
        if (new URL(origin).origin !== new URL(request.url).origin) {
          return jsonResponse({ error: 'forbidden_origin' }, 403);
        }
      } catch {
        return jsonResponse({ error: 'invalid_origin' }, 403);
      }
    }

    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return jsonResponse({ error: 'json_required' }, 415);
    }

    const contentLength = Number(request.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'submission_too_large' }, 413);
    }

    let payload: unknown;
    try {
      const body = await request.text();
      if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'submission_too_large' }, 413);
      }
      payload = JSON.parse(body);
    } catch {
      return jsonResponse({ error: 'invalid_json' }, 400);
    }

    if (!isRecord(payload)) {
      return jsonResponse({ error: 'invalid_submission' }, 400);
    }

    const { name, email, message, website } = payload;
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      typeof website !== 'string' ||
      name.trim().length < 1 ||
      name.trim().length > 120 ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 1 ||
      message.trim().length > 5_000
    ) {
      return jsonResponse({ error: 'invalid_submission' }, 400);
    }

    // Silently accept honeypot submissions without forwarding them to email.
    if (website.trim()) {
      return jsonResponse({ success: true });
    }

    try {
      const upstream = await fetch(`https://formsubmit.co/ajax/${CONTACT_RECIPIENT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          _subject: `Portfolio Inquiry from ${name.trim()}`,
          _replyto: email.trim(),
        }),
      });

      let upstreamPayload: unknown;
      try {
        upstreamPayload = await upstream.json();
      } catch {
        return jsonResponse({ error: 'email_service_invalid_response' }, 502);
      }

      if (
        !upstream.ok ||
        (isRecord(upstreamPayload) && upstreamPayload.success === false)
      ) {
        return jsonResponse({ error: 'email_service_rejected_submission' }, 502);
      }

      return jsonResponse({ success: true });
    } catch {
      return jsonResponse({ error: 'email_service_unavailable' }, 503);
    }
  },
};
