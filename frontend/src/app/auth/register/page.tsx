"use client";

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) {
      setError(error.message);
    } else {
      if (data.session) {
        router.push('/candidate/dashboard');
      } else {
        setMessage('Registration successful! You can now log in.');
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--background)' }}>
      <div style={{ background: 'var(--color-white)', padding: '3rem', borderRadius: '12px', width: '100%', maxWidth: '400px', border: '1px solid var(--color-neutral-light)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '48px', height: '48px', background: 'var(--color-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <span style={{ color: 'var(--color-secondary)', fontWeight: 800, fontSize: '1.5rem', fontFamily: 'var(--font-headline)' }}>T</span>
          </div>
          <h1 style={{ fontSize: '1.5rem', color: 'var(--color-primary)', fontFamily: 'var(--font-headline)', marginBottom: '0.5rem' }}>Create Account</h1>
          <p style={{ color: 'var(--color-neutral)', fontSize: '0.875rem' }}>Join TalentPulse to apply for roles</p>
        </div>

        {error && <div style={{ background: 'var(--color-error)', color: 'white', padding: '0.75rem', borderRadius: '6px', fontSize: '0.875rem', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        {message && <div style={{ background: 'var(--color-success)', color: 'white', padding: '0.75rem', borderRadius: '6px', fontSize: '0.875rem', marginBottom: '1rem', textAlign: 'center' }}>{message}</div>}

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>FULL NAME</label>
            <input required type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)' }} />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>EMAIL ADDRESS</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)' }} />
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>PASSWORD</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)' }} />
          </div>

          <button disabled={loading} type="submit" style={{ width: '100%', padding: '0.75rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-neutral)' }}>
          Already have an account? <Link href="/auth/login" style={{ color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'none' }}>Log in here</Link>
        </div>
      </div>
    </div>
  );
}
