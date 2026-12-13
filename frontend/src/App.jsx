import { LogOut, Ticket } from 'lucide-react';
import AdminEventPanel from './components/AdminEventPanel.jsx';
import AlertBanner from './components/AlertBanner.jsx';
import AuthView from './components/AuthView.jsx';
import EventCard from './components/EventCard.jsx';
import EventFilters from './components/EventFilters.jsx';
import MyBookingsView from './components/MyBookingsView.jsx';
import { useBookingApp } from './hooks/useBookingApp.js';

export default function App() {
  const {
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
    loadEvents,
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
  } = useBookingApp();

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
        <AlertBanner type="info" message={notice} />
        <AlertBanner type="error" message={error} />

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

            <EventFilters onSearch={handleSearch} onReset={loadEvents} />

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
