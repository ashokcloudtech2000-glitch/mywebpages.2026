let jwksCache = null;
let jwksFetchedAt = 0;

function base64UrlToBytes(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
}

async function getJwks(teamDomain) {
  const now = Date.now();
  if (jwksCache && now - jwksFetchedAt < 60 * 60 * 1000) return jwksCache;
  const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
  if (!response.ok) throw new Error('Could not fetch Access signing keys');
  jwksCache = await response.json();
  jwksFetchedAt = now;
  return jwksCache;
}

export async function verifyAdmin(request, env) {
  const teamDomain = env.ACCESS_TEAM_DOMAIN;
  const expectedAuds = String(env.ACCESS_AUD || '')
    .split(',')
    .map((aud) => aud.trim())
    .filter(Boolean);
  const allowed = String(env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  if (!teamDomain || expectedAuds.length === 0 || allowed.length === 0) {
    return { ok: false, status: 500, error: 'Admin login is not configured yet.' };
  }

  let token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) {
    const cookie = request.headers.get('Cookie') || '';
    const match = cookie.match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
    if (match) token = decodeURIComponent(match[1]);
  }
  if (!token) return { ok: false, status: 401, error: 'Login required.' };

  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, status: 401, error: 'Invalid login token.' };

  let header;
  let payload;
  try {
    header = decodeJsonPart(parts[0]);
    payload = decodeJsonPart(parts[1]);
  } catch {
    return { ok: false, status: 401, error: 'Invalid login token.' };
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return { ok: false, status: 401, error: 'Invalid login token.' };
  }
  if (payload.iss !== `https://${teamDomain}`) {
    return { ok: false, status: 401, error: 'Invalid login issuer.' };
  }
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.some((aud) => expectedAuds.includes(aud))) {
    return { ok: false, status: 401, error: 'Invalid login audience.' };
  }
  if (!payload.exp || payload.exp * 1000 <= Date.now()) {
    return { ok: false, status: 401, error: 'Login expired. Please sign in again.' };
  }
  const email = String(payload.email || '').toLowerCase();
  if (!allowed.includes(email)) {
    return { ok: false, status: 403, error: 'This email is not allowed to use the admin panel.' };
  }

  let jwks;
  try { jwks = await getJwks(teamDomain); } catch { return { ok: false, status: 500, error: 'Could not verify login right now. Please refresh.' }; }
  const jwk = (jwks.keys || []).find((key) => key.kid === header.kid);
  if (!jwk) return { ok: false, status: 401, error: 'Unknown login signing key.' };

  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    base64UrlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  );
  if (!valid) return { ok: false, status: 401, error: 'Invalid login signature.' };

  return { ok: true, email };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function indiaDay(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
