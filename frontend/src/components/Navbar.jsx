import { LogOut, Ticket } from 'lucide-react';

export default function Navbar({ role, view, onSelectEvents, onSelectBookings, onLogout }) {
  return (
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
            onClick={onSelectEvents}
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
            onClick={onSelectBookings}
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
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
