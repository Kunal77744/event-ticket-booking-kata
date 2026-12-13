import { formatDateTime } from '../utils/format.js';

export default function MyBookingsView({ bookings, onCancel }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">My Bookings</h2>

      {bookings.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 border border-slate-200">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const isConfirmed = booking.status === 'confirmed';
            return (
              <div
                key={booking.id}
                className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      Booking #{booking.id} · Event #{booking.event_id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isConfirmed
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {booking.tickets} ticket(s) · Total: ₹{booking.total_price} · Booked{' '}
                    {formatDateTime(booking.booked_at)}
                  </p>
                </div>

                {isConfirmed && (
                  <button
                    type="button"
                    onClick={() => onCancel(booking.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Cancel
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
