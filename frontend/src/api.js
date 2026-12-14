export async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch('/api' + path, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
    .catch(() => { throw new Error('Network error. Nothing was saved.'); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { status: res.status });
  return data;
}
