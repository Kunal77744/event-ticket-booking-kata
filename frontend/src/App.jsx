import { Ticket } from 'lucide-react';
import AdminEventPanel from './components/AdminEventPanel.jsx';
import AlertBanner from './components/AlertBanner.jsx';
import AuthView from './components/AuthView.jsx';
import EventCard from './components/EventCard.jsx';
import EventFilters from './components/EventFilters.jsx';
import MyBookingsView from './components/MyBookingsView.jsx';
import Navbar from './components/Navbar.jsx';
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
    clearMessages,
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
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar
        role={role}
        view={view}
        onSelectEvents={() => setView('events')}
        onSelectBookings={handleOpenBookings}
        onLogout={handleLogout}
      />

      <AlertBanner type="info" message={notice} floating onDismiss={clearMessages} />
      <AlertBanner type="error" message={error} floating onDismiss={clearMessages} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">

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

            <section aria-labelledby="upcoming-heading" className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <h2 id="upcoming-heading" className="font-headline text-2xl font-bold text-light-on-surface">
                  Upcoming Events
                </h2>
                <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant text-xs font-semibold tabular-nums">
                  {events.length} {events.length === 1 ? 'event' : 'events'}
                </span>
              </div>

              {events.length === 0 ? (
                <div className="rounded-xl bg-light-surface-container-lowest p-8 text-center text-sm text-light-on-surface-variant border border-light-outline-variant">
                  No events match your criteria.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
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

      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-light-primary text-light-on-primary">
              <Ticket className="h-4 w-4" />
            </span>
            <span className="font-headline text-sm font-semibold text-light-on-surface">
              Event Ticket Booking
            </span>
          </div>
          <span className="text-xs text-light-on-surface-variant">
            Incubyte TDD Assessment
          </span>
        </div>
      </footer>
    </div>
  );
}
