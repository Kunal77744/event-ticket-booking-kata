function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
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
  return requestJson('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function fetchUpcomingEvents(token) {
  return requestJson('/api/events', {
    headers: authHeaders(token),
  });
}

export function searchEvents(token, filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.set(key, value);
    }
  });
  return requestJson(`/api/events/search?${params.toString()}`, {
    headers: authHeaders(token),
  });
}

export function createEvent(token, payload) {
  return requestJson('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  });
}

export function updateEvent(token, eventId, payload) {
  return requestJson(`/api/events/${eventId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  });
}

export function deleteEvent(token, eventId) {
  return requestJson(`/api/events/${eventId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export function addEventSeats(token, eventId, seats) {
  return requestJson(`/api/events/${eventId}/add-seats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify({ seats }),
  });
}

export function bookEventTickets(token, eventId, tickets) {
  return requestJson(`/api/events/${eventId}/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify({ tickets }),
  });
}

export function fetchMyBookings(token) {
  return requestJson('/api/bookings/me', {
    headers: authHeaders(token),
  });
}

export function cancelBooking(token, bookingId) {
  return requestJson(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: authHeaders(token),
  });
}
