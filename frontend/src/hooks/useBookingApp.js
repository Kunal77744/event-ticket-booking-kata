import { useCallback, useEffect, useState } from 'react';
import {
  addEventSeats,
  bookEventTickets,
  cancelBooking,
  createEvent,
  decodeTokenRole,
  deleteEvent,
  fetchMyBookings,
  fetchUpcomingEvents,
  loginUser,
  registerUser,
  searchEvents,
  updateEvent,
} from '../api.js';

export function useBookingApp() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [view, setView] = useState('events');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const role = decodeTokenRole(token);
  const isAdmin = role === 'admin';

  const runAction = useCallback(async (task, successMessage = '') => {
    setError('');
    setNotice('');
    try {
      const result = await task();
      if (successMessage) {
        setNotice(successMessage);
      }
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  const loadEvents = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      const includePast = decodeTokenRole(activeToken) === 'admin';
      setEvents(await fetchUpcomingEvents(activeToken, { includePast }));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadBookings = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      setBookings(await fetchMyBookings(activeToken));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadEvents(token);
    }
  }, [token, loadEvents]);

  useEffect(() => {
    if (!notice && !error) return undefined;
    const timer = setTimeout(() => {
      setNotice('');
      setError('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [notice, error]);

  const clearMessages = useCallback(() => {
    setError('');
    setNotice('');
  }, []);

  async function handleRegister(payload) {
    const res = await runAction(
      () => registerUser(payload),
      'Account created. Please sign in.'
    );
    return res !== null;
  }

  async function handleLogin(payload) {
    const data = await runAction(() => loginUser(payload));
    if (data?.access_token) {
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
      setView('events');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
    setEvents([]);
    setBookings([]);
    setEditingEvent(null);
    setError('');
    setNotice('');
  }

  async function handleSearch(filters) {
    const data = await runAction(() => searchEvents(token, filters));
    if (data) setEvents(data);
  }

  async function handleBook(eventId, tickets) {
    const booking = await runAction(async () => {
      const created = await bookEventTickets(token, eventId, tickets);
      await loadEvents(token);
      return created;
    });
    if (booking) {
      const msg = booking.tickets
        ? `Booked ${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'} (₹${Number(
            booking.total_price
          ).toFixed(2)})!`
        : 'Tickets booked successfully.';
      setNotice(msg);
    }
  }

  async function handleSaveEvent(payload) {
    const saved = await runAction(async () => {
      if (editingEvent) {
        await updateEvent(token, editingEvent.id, payload);
        setEditingEvent(null);
      } else {
        await createEvent(token, payload);
      }
      await loadEvents(token);
      return true;
    }, editingEvent ? 'Event updated.' : 'Event created.');
    return Boolean(saved);
  }

  async function handleDeleteEvent(eventId) {
    await runAction(async () => {
      await deleteEvent(token, eventId);
      await loadEvents(token);
      return true;
    }, 'Event deleted.');
  }

  async function handleAddSeats(eventId, seats) {
    await runAction(async () => {
      await addEventSeats(token, eventId, seats);
      await loadEvents(token);
      return true;
    }, `Added ${seats} seats.`);
  }

  async function handleOpenBookings() {
    setView('bookings');
    await loadBookings(token);
  }

  async function handleCancelBooking(bookingId) {
    await runAction(async () => {
      await cancelBooking(token, bookingId);
      await loadBookings(token);
      await loadEvents(token);
      return true;
    }, 'Booking cancelled and seats restored.');
  }

  return {
    token,
    role,
    isAdmin,
    view,
    setView,
    events,
    bookings,
    editingEvent,
    setEditingEvent,
    error,
    notice,
    clearMessages,
    loadEvents: () => loadEvents(token),
    handleRegister,
    handleLogin,
    handleLogout,
    handleSearch,
    handleBook,
    handleSaveEvent,
    handleDeleteEvent,
    handleAddSeats,
    handleOpenBookings,
    handleCancelBooking,
  };
}
