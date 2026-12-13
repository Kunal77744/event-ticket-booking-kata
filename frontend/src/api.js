export function buildApiUrl(path, baseUrl = import.meta.env.VITE_API_URL || '') {
  const normalizedBase = baseUrl.trim().replace(/\/+$/, '');
  return normalizedBase ? `${normalizedBase}${path}` : path;
}

async function requestJson(url, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildApiUrl(url), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed (${response.status})`);
  }
  return data;
}

export function decodeTokenRole(token) {
  if (!token) return null;
  try {
    const [, payload] = token.split('.');
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded.role || 'user';
  } catch {
    return 'user';
  }
}

export function registerUser(payload) {
  return requestJson('/api/auth/register', { method: 'POST', body: payload });
}

export function loginUser(payload) {
  return requestJson('/api/auth/login', { method: 'POST', body: payload });
}

export function buildEventsListPath(includePast = false) {
  return includePast ? '/api/events?include_past=true' : '/api/events';
}

export function fetchUpcomingEvents(token, { includePast = false } = {}) {
  return requestJson(buildEventsListPath(includePast), { token });
}

export function searchEvents(token, filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.set(key, value);
    }
  });
  return requestJson(`/api/events/search?${params.toString()}`, { token });
}

export function createEvent(token, payload) {
  return requestJson('/api/events', { method: 'POST', token, body: payload });
}

export function updateEvent(token, eventId, payload) {
  return requestJson(`/api/events/${eventId}`, { method: 'PUT', token, body: payload });
}

export function deleteEvent(token, eventId) {
  return requestJson(`/api/events/${eventId}`, { method: 'DELETE', token });
}

export function addEventSeats(token, eventId, seats) {
  return requestJson(`/api/events/${eventId}/add-seats`, {
    method: 'POST',
    token,
    body: { seats },
  });
}

export function bookEventTickets(token, eventId, tickets) {
  return requestJson(`/api/events/${eventId}/book`, {
    method: 'POST',
    token,
    body: { tickets },
  });
}

export function fetchMyBookings(token) {
  return requestJson('/api/bookings/me', { token });
}

export function cancelBooking(token, bookingId) {
  return requestJson(`/api/bookings/${bookingId}/cancel`, { method: 'POST', token });
}
