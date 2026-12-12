import React, { useState } from 'react';
import { Building2, Lock, Mail, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthScreenProps {
  onContinueDemo: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onContinueDemo }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [city, setCity] = useState('');
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
        if (signUpErr) throw signUpErr;
        if (data.user) {
          await supabase.from('properties').insert({
            owner_id: data.user.id,
            name: hotelName.trim() || 'My Hotel',
            city: city.trim() || 'Metro City',
            upi_id: upiId.trim() || 'hotel@upi',
            upi_name: hotelName.trim() || 'My Hotel',
          });
        }
        setInfo('Account created! Check your email to confirm (if required) or sign in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-3d-shell flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-blue-100 bg-white p-6 shadow-md">
        <div className="text-center">
          <h1 className="font-display text-2xl font-extrabold text-gray-900">
            main<span className="text-[#3b82f6]">ager</span> HOTEL PMS
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            1 System, Poora Hotel Aapke Phone Par · Cloud Sync
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-1.5 text-xs font-bold ${
              mode === 'login' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-lg py-1.5 text-xs font-bold ${
              mode === 'signup' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500'
            }`}
          >
            Register Hotel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'signup' && (
            <>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="Hotel Name (e.g. Hotel Nexa)"
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="UPI ID (optional)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-semibold text-rose-700">{error}</p>}
          {info && <p className="rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-700">{info}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1E6FD9] py-2.5 text-sm font-bold text-white hover:bg-[#1558B0] disabled:opacity-50"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Log in to Dashboard' : 'Create Hotel Account'}
          </button>
        </form>

        <div className="mt-4 border-t border-gray-100 pt-4 text-center">
          <button
            type="button"
            onClick={onContinueDemo}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2E57] hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#1E6FD9]" /> Continue in Offline Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
};
