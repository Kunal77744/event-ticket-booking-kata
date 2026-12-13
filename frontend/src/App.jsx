import { useCallback, useEffect, useState } from 'react';
import { LogOut, Ticket } from 'lucide-react';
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
} from './api.js';
import AdminEventPanel from './components/AdminEventPanel.jsx';
import AuthView from './components/AuthView.jsx';
import EventCard from './components/EventCard.jsx';
import EventFilters from './components/EventFilters.jsx';
import MyBookingsView from './components/MyBookingsView.jsx';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [view, setView] = useState('events');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const role = decodeTokenRole(token);
  const isAdmin = role === 'admin';

  const loadEvents = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      const data = await fetchUpcomingEvents(activeToken);
      setEvents(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadBookings = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      const data = await fetchMyBookings(activeToken);
      setBookings(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadEvents(token);
    }
  }, [token, loadEvents]);

  async function handleRegister(payload) {
    setError('');
    setNotice('');
    try {
      await registerUser(payload);
      setNotice('Account created. Please sign in.');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleLogin(payload) {
    setError('');
    setNotice('');
    try {
      const data = await loginUser(payload);
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
      setView('events');
    } catch (err) {
      setError(err.message);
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
    setError('');
    try {
      const data = await searchEvents(token, filters);
      setEvents(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBook(eventId, tickets) {
    setError('');
    setNotice('');
    try {
      await bookEventTickets(token, eventId, tickets);
      setNotice('Tickets booked successfully.');
      await loadEvents(token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveEvent(payload) {
    setError('');
    setNotice('');
    try {
      if (editingEvent) {
        await updateEvent(token, editingEvent.id, payload);
        setNotice('Event updated.');
        setEditingEvent(null);
      } else {
        await createEvent(token, payload);
        setNotice('Event created.');
      }
      await loadEvents(token);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleDeleteEvent(eventId) {
    setError('');
    setNotice('');
    try {
      await deleteEvent(token, eventId);
      setNotice('Event deleted.');
      await loadEvents(token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSeats(eventId, seats) {
    setError('');
    setNotice('');
    try {
      await addEventSeats(token, eventId, seats);
      setNotice(`Added ${seats} seats.`);
      await loadEvents(token);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleOpenBookings() {
    setView('bookings');
    await loadBookings(token);
  }

  async function handleCancelBooking(bookingId) {
    setError('');
    setNotice('');
    try {
      await cancelBooking(token, bookingId);
      setNotice('Booking cancelled and seats restored.');
      await loadBookings(token);
      await loadEvents(token);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token) {
    return (
      <AuthView
        onLogin={handleLogin}
        onRegister={handleRegister}
        error={error}
        notice={notice}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Ticket className="h-5 w-5" />
            </div>
            <span className="font-bold text-slate-900">Event Ticket Booking</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 capitalize">
              {role}
            </span>
          </div>

          <nav className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('events')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                view === 'events'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Events
            </button>
            <button
              type="button"
              onClick={handleOpenBookings}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                view === 'bookings'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {notice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {view === 'bookings' ? (
          <MyBookingsView bookings={bookings} onCancel={handleCancelBooking} />
        ) : (
          <>
            {isAdmin && (
              <AdminEventPanel
                editingEvent={editingEvent}
                onSave={handleSaveEvent}
                onCancelEdit={() => setEditingEvent(null)}
              />
            )}

            <EventFilters onSearch={handleSearch} onReset={() => loadEvents(token)} />

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Upcoming Events</h2>
              {events.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 border border-slate-200">
                  No events match your criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isAdmin={isAdmin}
                      onBook={handleBook}
                      onEdit={setEditingEvent}
                      onDelete={handleDeleteEvent}
                      onAddSeats={handleAddSeats}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
