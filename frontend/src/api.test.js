import { describe, expect, it } from 'vitest';
import { buildApiUrl, buildEventsListPath } from './api.js';

describe('API URL builder', () => {
  it('uses relative path when VITE_API_URL is empty and trims trailing slash when set', () => {
    expect(buildApiUrl('/api/events', '')).toBe('/api/events');
    expect(buildApiUrl('/api/events', 'https://api.example.com/')).toBe(
      'https://api.example.com/api/events'
    );
  });

  it('includes include_past=true only when requested for admin', () => {
    expect(buildEventsListPath(false)).toBe('/api/events');
    expect(buildEventsListPath(true)).toBe('/api/events?include_past=true');
  });
});
