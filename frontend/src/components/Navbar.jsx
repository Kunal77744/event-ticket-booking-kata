import { LogOut, Ticket } from 'lucide-react';

export default function Navbar({ role, view, onSelectEvents, onSelectBookings, onLogout }) {
  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-lg bg-light-primary text-light-on-primary">
            <Ticket className="h-5 w-5" />
          </span>
          <span className="font-headline text-lg font-semibold text-light-on-surface truncate">
            Event Ticket Booking
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant text-xs font-semibold border border-light-outline-variant capitalize shrink-0">
            {role}
          </span>
        </div>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onSelectEvents}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              view === 'events'
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            Events
          </button>
          <button
            type="button"
            onClick={onSelectBookings}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              view === 'bookings'
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            My Bookings
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low text-sm font-semibold transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
