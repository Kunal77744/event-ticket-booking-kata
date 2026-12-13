import { useState } from 'react';
import { Ticket } from 'lucide-react';
import AlertBanner from './AlertBanner.jsx';

export default function AuthView({ onLogin, onRegister, error, notice }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (mode === 'register') {
      const ok = await onRegister({ name, email, password, role: 'user' });
      if (ok) {
        setMode('login');
        setName('');
        setEmail('');
        setPassword('');
      }
      return;
    }
    await onLogin({ email, password });
  }

  return (
    <main className="min-h-screen bg-light-surface flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full rounded-xl bg-light-surface-container-lowest p-6 sm:p-8 border border-light-outline-variant">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-headline text-xl font-bold text-light-on-surface">
              Event Ticket Booking
            </h1>
            <p className="text-xs text-light-on-surface-variant">
              Reserve seats for upcoming live experiences
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-light-surface-container rounded-lg mb-6 border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 text-sm font-semibold rounded-md transition-colors ${
              mode === 'login'
                ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 text-sm font-semibold rounded-md transition-colors ${
              mode === 'register'
                ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Register
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <AlertBanner type="info" message={notice} />
          <AlertBanner type="error" message={error} />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
                Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                placeholder="Your full name"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-light-on-surface-variant mb-1.5">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary hover:bg-light-primary-container transition-colors"
          >
            {mode === 'register' ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}
