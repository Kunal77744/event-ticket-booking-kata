import { useState } from 'react';
import { Search } from 'lucide-react';
import { EVENT_CATEGORIES } from '../constants.js';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  start_date: '',
  end_date: '',
  min_price: '',
  max_price: '',
};

export default function EventFilters({ onSearch, onReset }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  function updateField(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(filters);
  }

  function handleClear() {
    setFilters(INITIAL_FILTERS);
    onReset();
  }

  return (
    <section aria-label="Search and filter events" className="p-5 sm:p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-3">
          <label htmlFor="filter-name" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Search by name"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filter-venue" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="Filter by venue"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-category" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            <option value="">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-min-price" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Min Price
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            value={filters.min_price}
            onChange={(e) => updateField('min_price', e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-max-price" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Max Price
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            value={filters.max_price}
            onChange={(e) => updateField('max_price', e.target.value)}
            placeholder="5000"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-4">
          <label htmlFor="filter-start-date" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            Start Date
          </label>
          <input
            id="filter-start-date"
            type="datetime-local"
            value={filters.start_date}
            onChange={(e) => updateField('start_date', e.target.value)}
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="lg:col-span-4">
          <label htmlFor="filter-end-date" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
            End Date
          </label>
          <input
            id="filter-end-date"
            type="datetime-local"
            value={filters.end_date}
            onChange={(e) => updateField('end_date', e.target.value)}
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low text-sm font-semibold transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container text-sm font-semibold transition-colors"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </form>
    </section>
  );
}
