import { useEffect, useState } from 'react';
import { EVENT_CATEGORIES } from '../constants.js';
import { toLocalDateTimeInput } from '../utils/format.js';

const EMPTY_FORM = {
  event_code: '',
  name: '',
  venue: '',
  category: 'conference',
  date_time: '',
  ticket_price: '500',
  seats_available: '50',
};

export default function AdminEventPanel({ editingEvent, onSave, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingEvent) {
      setForm({
        event_code: editingEvent.event_code,
        name: editingEvent.name,
        venue: editingEvent.venue,
        category: editingEvent.category,
        date_time: toLocalDateTimeInput(editingEvent.date_time),
        ticket_price: String(editingEvent.ticket_price),
        seats_available: String(editingEvent.seats_available),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingEvent]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const ok = await onSave({
      ...form,
      date_time: new Date(form.date_time).toISOString(),
      ticket_price: Number(form.ticket_price),
      seats_available: Number(form.seats_available),
    });
    if (ok && !editingEvent) {
      setForm(EMPTY_FORM);
    }
  }

  return (
    <section className="rounded-xl bg-light-surface-container-lowest p-5 sm:p-6 border border-light-outline-variant space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-headline text-base font-bold text-light-on-surface">
          {editingEvent ? 'Admin: Update Event' : 'Admin: Manage Events'}
        </h2>
        {editingEvent && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-semibold text-light-on-surface-variant hover:text-light-on-surface"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          required
          placeholder="Event Code"
          value={form.event_code}
          onChange={(e) => updateField('event_code', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />
        <input
          type="text"
          required
          placeholder="Event Name"
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />
        <input
          type="text"
          required
          placeholder="Venue"
          value={form.venue}
          onChange={(e) => updateField('venue', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />
        <select
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        >
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
        <input
          type="datetime-local"
          required
          value={form.date_time}
          onChange={(e) => updateField('date_time', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
        />
        <input
          type="number"
          required
          min="0"
          step="0.01"
          placeholder="Ticket Price"
          value={form.ticket_price}
          onChange={(e) => updateField('ticket_price', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
        />
        <input
          type="number"
          required
          min="0"
          placeholder="Seats Available"
          value={form.seats_available}
          onChange={(e) => updateField('seats_available', e.target.value)}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary hover:bg-light-primary-container transition-colors"
        >
          {editingEvent ? 'Update Event' : 'Create Event'}
        </button>
      </form>
    </section>
  );
}
