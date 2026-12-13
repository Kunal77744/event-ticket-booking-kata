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
      <Navbar
        role={role}
        view={view}
        onSelectEvents={() => setView('events')}
        onSelectBookings={handleOpenBookings}
        onLogout={handleLogout}
      />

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
