import assert from 'node:assert/strict';

const origin = new URL(process.argv[2]);
assert.equal(origin.protocol, 'https:', 'Use the HTTPS dashboard origin');
assert.equal(origin.href, origin.origin + '/', 'Expected a dashboard origin without a path');

for (const path of ['/login', '/dashboard', '/admin', '/auth/admin/overview', '/auth/me', '/forges?limit=1', '/templates']) {
  const page = path === '/login' || path === '/dashboard' || path === '/admin';
  const response = await fetch(new URL(path, origin), {
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  await response.body?.cancel();
  assert.equal(response.status, page ? 200 : 401, path);
  assert.match(response.headers.get('content-type') ?? '', page ? /^text\/html\b/ : /^application\/json\b/, path);
  console.log(path, response.status);
}
