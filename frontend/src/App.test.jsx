import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

function makeJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

describe('Event Ticket Booking SPA', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('allows user registration and login, then displays upcoming events', async () => {
    const user = userEvent.setup();
    const token = makeJwt({ sub: '1', role: 'user' });
    global.fetch = vi.fn((url, options = {}) => {
      if (url.endsWith('/api/auth/register')) {
        return jsonResponse({ id: 1, name: 'Alice', email: 'alice@example.com', role: 'user' }, 201);
      }
      if (url.endsWith('/api/auth/login')) {
        return jsonResponse({ access_token: token, token_type: 'bearer' });
      }
      if (url.endsWith('/api/events') && (!options.method || options.method === 'GET')) {
        return jsonResponse([
          {
            id: 10,
            event_code: 'CONF-2026',
            name: 'Craft Conf',
            venue: 'Ahmedabad',
            category: 'conference',
            date_time: futureIso,
            ticket_price: '500.00',
            seats_available: 25,
          },
        ]);
      }
      return jsonResponse({ detail: 'Not found' }, 404);
    });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /register/i }));
    await user.type(screen.getByLabelText(/name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Craft Conf')).toBeInTheDocument();
  });

  it('supports searching and filtering events by name, venue, category, date range, and price range', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', makeJwt({ sub: '1', role: 'user' }));
    global.fetch = vi.fn((url) => {
      if (url.includes('/api/events/search')) {
        return jsonResponse([
          {
            id: 11,
            event_code: 'ROCK-1',
            name: 'Rock Night',
            venue: 'Mumbai Arena',
            category: 'concert',
            date_time: futureIso,
            ticket_price: '1200.00',
            seats_available: 40,
          },
        ]);
      }
      if (url.endsWith('/api/events')) {
        return jsonResponse([]);
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    await user.type(screen.getByPlaceholderText(/search by name/i), 'Rock');
    await user.type(screen.getByPlaceholderText(/venue/i), 'Mumbai');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.type(screen.getByLabelText(/min price/i), '500');
    await user.type(screen.getByLabelText(/max price/i), '1500');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText('Rock Night')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/events/search?'),
      expect.any(Object)
    );
  });

  it('allows booking tickets and disables Book button when sold out or already started', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', makeJwt({ sub: '1', role: 'user' }));
    global.fetch = vi.fn((url, options = {}) => {
      if (url.endsWith('/api/events') && (!options.method || options.method === 'GET')) {
        return jsonResponse([
          {
            id: 1,
            event_code: 'OPEN-1',
            name: 'Open Event',
            venue: 'Pune',
            category: 'concert',
            date_time: futureIso,
            ticket_price: '200.00',
            seats_available: 5,
          },
          {
            id: 2,
            event_code: 'SOLD-1',
            name: 'Sold Out Event',
            venue: 'Delhi',
            category: 'sports',
            date_time: futureIso,
            ticket_price: '300.00',
            seats_available: 0,
          },
          {
            id: 3,
            event_code: 'PAST-1',
            name: 'Started Event',
            venue: 'Goa',
            category: 'theatre',
            date_time: pastIso,
            ticket_price: '150.00',
            seats_available: 10,
          },
        ]);
      }
      if (url.endsWith('/api/events/1/book')) {
        return jsonResponse({ id: 99, event_id: 1, user_id: 1, tickets: 2, total_price: '400.00', status: 'confirmed' }, 201);
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    expect(await screen.findByText('Open Event')).toBeInTheDocument();
    const bookButtons = screen.getAllByRole('button', { name: /^book$/i });
    expect(bookButtons[0]).toBeEnabled();
    expect(bookButtons[1]).toBeDisabled();
    expect(bookButtons[2]).toBeDisabled();

    await user.click(bookButtons[0]);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/events/1/book'),
      expect.objectContaining({ method: 'POST' })
    );
    const toast = await screen.findByRole('status');
    expect(toast).toHaveTextContent(/booked/i);
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
  });

  it('displays My Bookings view and allows cancelling a confirmed booking', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', makeJwt({ sub: '1', role: 'user' }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith('/api/events')) return jsonResponse([]);
      if (url.endsWith('/api/bookings/me')) {
        return jsonResponse([
          {
            id: 50,
            user_id: 1,
            event_id: 10,
            tickets: 2,
            total_price: '1000.00',
            booked_at: futureIso,
            status: 'confirmed',
          },
        ]);
      }
      if (url.endsWith('/api/bookings/50/cancel')) {
        return jsonResponse({
          id: 50,
          user_id: 1,
          event_id: 10,
          tickets: 2,
          total_price: '1000.00',
          booked_at: futureIso,
          status: 'cancelled',
        });
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /my bookings/i }));
    const cancelBtn = await screen.findByRole('button', { name: /cancel/i });
    await user.click(cancelBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/bookings/50/cancel'),
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('provides Admin UI controls to create, update, delete events and add seats', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', makeJwt({ sub: '1', role: 'admin' }));
    global.fetch = vi.fn((url, options = {}) => {
      if (url.includes('/api/events') && (!options.method || options.method === 'GET')) {
        return jsonResponse([
          {
            id: 7,
            event_code: 'ADM-1',
            name: 'Admin Event',
            venue: 'HQ',
            category: 'conference',
            date_time: futureIso,
            ticket_price: '100.00',
            seats_available: 10,
          },
        ]);
      }
      if (url.endsWith('/api/events') && options.method === 'POST') {
        return jsonResponse({ id: 8, event_code: 'ADM-2', name: 'New Event' }, 201);
      }
      if (url.endsWith('/api/events/7/add-seats')) {
        return jsonResponse({ id: 7, seats_available: 30 });
      }
      if (url.endsWith('/api/events/7') && options.method === 'DELETE') {
        return Promise.resolve({ ok: true, status: 204, json: () => Promise.resolve({}) });
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    expect(await screen.findByText('Admin Event')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /admin: manage events/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create event/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add seats/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/events/7'),
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  it('shows clear Sold Out and Event Started badges and parses naive UTC timestamps', async () => {
    localStorage.setItem('token', makeJwt({ sub: '1', role: 'user' }));
    const naivePastUtc = new Date(Date.now() - 60 * 60 * 1000).toISOString().replace('Z', '');
    global.fetch = vi.fn((url) => {
      if (url.endsWith('/api/events')) {
        return jsonResponse([
          {
            id: 1,
            event_code: 'SOLD-9',
            name: 'Sold Show',
            venue: 'Pune',
            category: 'concert',
            date_time: futureIso,
            ticket_price: '300.00',
            seats_available: 0,
          },
          {
            id: 2,
            event_code: 'PAST-9',
            name: 'Started Show',
            venue: 'Delhi',
            category: 'theatre',
            date_time: naivePastUtc,
            ticket_price: '200.00',
            seats_available: 12,
          },
        ]);
      }
      return jsonResponse({}, 404);
    });

    render(<App />);

    expect(await screen.findByText('Sold Show')).toBeInTheDocument();
    expect(screen.getByText('Sold Out')).toBeInTheDocument();
    expect(screen.getByText('Event Started')).toBeInTheDocument();
    const bookButtons = screen.getAllByRole('button', { name: /^book$/i });
    expect(bookButtons[0]).toBeDisabled();
    expect(bookButtons[1]).toBeDisabled();
  });

  it('formats dates without seconds and converts UTC to local datetime-local input', async () => {
    const { formatDateTime, toLocalDateTimeInput } = await import('./utils/format.js');
    const sample = '2026-12-20T10:30:45';
    const formatted = formatDateTime(sample);
    expect(formatted).not.toMatch(/:\d{2}:\d{2}/);

    const localInput = toLocalDateTimeInput(sample);
    const expectedDate = new Date('2026-12-20T10:30:45Z');
    const pad = (n) => String(n).padStart(2, '0');
    const expected = `${expectedDate.getFullYear()}-${pad(expectedDate.getMonth() + 1)}-${pad(
      expectedDate.getDate()
    )}T${pad(expectedDate.getHours())}:${pad(expectedDate.getMinutes())}`;
    expect(localInput).toBe(expected);
  });
});
