import { describe, expect, it } from 'vitest';
import { buildApiUrl } from './api.js';

describe('API URL builder', () => {
  it('uses relative path when VITE_API_URL is empty and trims trailing slash when set', () => {
    expect(buildApiUrl('/api/events', '')).toBe('/api/events');
    expect(buildApiUrl('/api/events', 'https://api.example.com/')).toBe(
      'https://api.example.com/api/events'
    );
  });
});
