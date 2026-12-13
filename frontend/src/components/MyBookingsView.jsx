import { formatDateTime } from '../utils/format.js';

export default function MyBookingsView({ bookings, onCancel }) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-headline text-2xl font-bold text-light-on-surface">My Bookings</h2>
        <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant text-xs font-semibold tabular-nums">
          {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
        </span>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl bg-light-surface-container-lowest p-8 text-center text-sm text-light-on-surface-variant border border-light-outline-variant">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const isConfirmed = booking.status === 'confirmed';
            return (
              <div
                key={booking.id}
                className="rounded-xl bg-light-surface-container-lowest p-5 border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-headline font-semibold text-light-on-surface">
                      Booking #{booking.id} · Event #{booking.event_id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        isConfirmed
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-sm text-light-on-surface-variant tabular-nums">
                    {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · Total: ₹
                    {Number(booking.total_price).toFixed(2)} · Booked{' '}
                    {formatDateTime(booking.booked_at)}
                  </p>
                </div>

                {isConfirmed && (
                  <button
                    type="button"
                    onClick={() => onCancel(booking.id)}
                    className="rounded-lg border border-light-outline-variant bg-light-error-container px-4 py-2 text-sm font-semibold text-light-on-error-container hover:opacity-90 transition-opacity shrink-0"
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
