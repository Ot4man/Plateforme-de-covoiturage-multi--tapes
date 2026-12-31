export async function api(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch('/api' + path, {
      method,
      signal,
      headers: body
        ? { 'Content-Type': 'application/json', Accept: 'application/json' }
        : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('The ride service is unreachable. Check your connection and try again.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok && data !== null) return data;
  if (!data || response.status >= 500)
    throw new Error('The ride service is unavailable. Please try again shortly.');
  throw new Error(
    data.message ||
      data.error ||
      Object.entries(data)
        .map(([key, value]) => key + ' · ' + value)
        .join(', ') ||
      'The request could not be completed.',
  );
}

export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function localMinute(date = new Date()) {
  return (
    localDate(date) +
    'T' +
    String(date.getHours()).padStart(2, '0') +
    ':' +
    String(date.getMinutes()).padStart(2, '0')
  );
}

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const formatTime = (value) =>
  new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const money = (value) =>
  new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format(value) + ' MAD';
export const orderedStops = (trip) => [...trip.pointsArret].sort((a, b) => a.ordre - b.ordre);
