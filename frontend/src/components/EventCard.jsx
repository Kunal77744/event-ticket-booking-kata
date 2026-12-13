import { useState } from 'react';
import { Calendar, MapPin, Tag, Users } from 'lucide-react';
import { formatDateTime, isEventStarted } from '../utils/format.js';

export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }) {
  const [tickets, setTickets] = useState(1);
  const [extraSeats, setExtraSeats] = useState(10);

  const hasStarted = isEventStarted(event.date_time);
  const isSoldOut = event.seats_available <= 0;
  const bookingDisabled = hasStarted || isSoldOut;

  const seatTone = isSoldOut
    ? 'text-light-error'
    : event.seats_available <= 10
      ? 'text-warning'
      : 'text-success';

  return (
    <article className="h-full rounded-xl bg-light-surface-container-lowest p-5 border border-light-outline-variant hover:border-light-outline transition-colors flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded bg-light-surface-variant text-light-primary font-mono text-xs font-medium">
              {event.event_code}
            </span>
            {hasStarted && (
              <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-xs font-semibold">
                Event Started
              </span>
            )}
            {isSoldOut && (
              <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container text-xs font-semibold">
                Sold Out
              </span>
            )}
          </div>
          <span className="font-headline text-lg font-semibold text-light-on-surface tabular-nums shrink-0">
            ₹{Number(event.ticket_price).toFixed(2)}
          </span>
        </div>

        <h3 className="font-headline text-lg font-semibold text-light-on-surface break-words">
          {event.name}
        </h3>

        <ul className="space-y-2 text-sm text-light-on-surface-variant">
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-light-on-surface-variant" />
            <span className="break-words">{event.venue}</span>
          </li>
          <li className="flex items-center gap-2">
            <Tag className="h-4 w-4 shrink-0 text-light-on-surface-variant" />
            <span className="capitalize">{event.category}</span>
          </li>
          <li className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-light-on-surface-variant" />
            <span className="tabular-nums">{formatDateTime(event.date_time)}</span>
          </li>
          <li className={`flex items-center gap-2 font-medium ${seatTone}`}>
            <Users className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats available`}
            </span>
          </li>
        </ul>
      </div>

      <div className="space-y-3 pt-4 border-t border-light-outline-variant">
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={Math.max(event.seats_available, 1)}
            value={tickets}
            disabled={bookingDisabled}
            aria-label={`Tickets for ${event.name}`}
            onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
            className="w-20 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none disabled:opacity-60"
          />
          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBook(event.id, tickets)}
            className="flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:bg-light-surface-container-highest disabled:text-light-on-surface-variant disabled:opacity-75 disabled:cursor-not-allowed"
          >
            Book
          </button>
        </div>

        {isAdmin && (
          <div className="pt-3 border-t border-light-outline-variant space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={extraSeats}
                aria-label={`Seats to add for ${event.name}`}
                onChange={(e) => setExtraSeats(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-xs tabular-nums"
              />
              <button
                type="button"
                onClick={() => onAddSeats(event.id, extraSeats)}
                className="rounded-lg border border-light-outline-variant bg-light-surface-variant px-3 py-1.5 text-xs font-semibold text-light-primary hover:bg-light-surface-container transition-colors"
              >
                Add Seats
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="flex-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event.id)}
                className="flex-1 rounded-lg border border-light-outline-variant bg-light-error-container px-3 py-1.5 text-xs font-semibold text-light-on-error-container hover:opacity-90 transition-opacity"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
