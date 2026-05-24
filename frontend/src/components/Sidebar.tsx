"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'Job Positions', href: '/jobs', icon: '💼' },
  { label: 'Resume Analysis', href: '/', icon: '📄' },
  { label: 'Recruiter Triage', href: '/triage', icon: '👥' },
  { label: 'Interview Pipeline', href: '/pipeline', icon: '🔄' },
  { label: 'Talent Library', href: '#', icon: '📚' },
  { label: 'Settings', href: '#', icon: '⚙️' },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      minHeight: '100vh',
      background: 'var(--color-white)',
      borderRight: '1px solid var(--color-neutral-light)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem 0',
      position: 'fixed',
      left: 0,
      top: 0,
      bottom: 0,
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 1.5rem', marginBottom: '2.5rem' }}>
        <div style={{
          width: '36px', height: '36px',
          background: 'var(--color-primary)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ color: 'var(--color-secondary)', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-headline)' }}>T</span>
        </div>
        <span style={{ fontWeight: 700, fontSize: '1.1rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>TalentPulse</span>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href === '/' && pathname === '/report');
          return (
            <Link key={item.label} href={item.href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--color-primary)' : 'var(--color-neutral)',
              background: isActive ? 'var(--color-neutral-lighter)' : 'transparent',
              transition: 'all 0.15s ease',
              textDecoration: 'none',
            }}>
              <span style={{ fontSize: '1rem' }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* New Analysis Button */}
      <div style={{ padding: '0 1.5rem', marginTop: 'auto' }}>
        <Link href="/" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          padding: '0.75rem',
          borderRadius: '8px',
          background: 'var(--color-secondary)',
          color: 'var(--color-primary)',
          fontWeight: 600,
          fontSize: '0.875rem',
          textDecoration: 'none',
          transition: 'opacity 0.15s ease',
        }}>
          New Analysis
        </Link>
      </div>
    </aside>
  );
};
