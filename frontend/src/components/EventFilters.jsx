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
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-medium text-slate-600 mb-1">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Search by name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="block text-xs font-medium text-slate-600 mb-1">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="Filter by venue"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-medium text-slate-600 mb-1">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-600 mb-1">
              Min Price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              value={filters.min_price}
              onChange={(e) => updateField('min_price', e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-600 mb-1">
              Max Price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              value={filters.max_price}
              onChange={(e) => updateField('max_price', e.target.value)}
              placeholder="5000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto">
          <div className="w-full">
            <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-600 mb-1">
              Start Date
            </label>
            <input
              id="filter-start-date"
              type="datetime-local"
              value={filters.start_date}
              onChange={(e) => updateField('start_date', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="w-full">
            <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-600 mb-1">
              End Date
            </label>
            <input
              id="filter-end-date"
              type="datetime-local"
              value={filters.end_date}
              onChange={(e) => updateField('end_date', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
