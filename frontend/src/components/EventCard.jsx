import { useState } from 'react';
import { Calendar, MapPin, Tag, Users } from 'lucide-react';
import { formatDateTime, isEventStarted } from '../utils/format.js';

export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }) {
  const [tickets, setTickets] = useState(1);
  const [extraSeats, setExtraSeats] = useState(10);

  const hasStarted = isEventStarted(event.date_time);
  const isSoldOut = event.seats_available <= 0;
  const bookingDisabled = hasStarted || isSoldOut;

  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {event.event_code}
              </span>
              {hasStarted && (
                <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  Event Started
                </span>
              )}
              {isSoldOut && (
                <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  Sold Out
                </span>
              )}
            </div>
            <h3 className="mt-2 text-lg font-bold text-slate-900 break-words">{event.name}</h3>
          </div>
          <span className="text-lg font-bold text-slate-900 shrink-0">₹{event.ticket_price}</span>
        </div>

        <div className="space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="break-words">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="capitalize">{event.category}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{formatDateTime(event.date_time)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats available`}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={Math.max(event.seats_available, 1)}
            value={tickets}
            disabled={bookingDisabled}
            aria-label={`Tickets for ${event.name}`}
            onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
            className="w-20 rounded-lg border border-slate-300 px-2.5 py-2 text-sm disabled:bg-slate-100"
          />
          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBook(event.id, tickets)}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
          >
            Book
          </button>
        </div>

        {isAdmin && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={extraSeats}
                aria-label={`Seats to add for ${event.name}`}
                onChange={(e) => setExtraSeats(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => onAddSeats(event.id, extraSeats)}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
              >
                Add Seats
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event.id)}
                className="flex-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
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
