"use client";

import React from 'react';

const topNavTabs = ['Dashboard', 'Triage', 'Analytics', 'History'];

export const TopBar: React.FC = () => {
  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0.75rem 2rem',
      background: 'var(--color-white)',
      borderBottom: '1px solid var(--color-neutral-light)',
    }}>
      {/* Left: Tabs */}
      <nav style={{ display: 'flex', gap: '0.25rem' }}>
        {topNavTabs.map((tab, i) => (
          <span key={tab} style={{
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            fontSize: '0.813rem',
            fontWeight: i === 0 ? 600 : 500,
            color: i === 0 ? 'var(--color-secondary)' : 'var(--color-neutral)',
            background: i === 0 ? 'var(--color-secondary-light)' : 'transparent',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}>
            {tab}
          </span>
        ))}
      </nav>

      {/* Right: Search + Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.5rem 1rem',
          background: 'var(--color-neutral-lighter)',
          borderRadius: '8px',
          border: '1px solid var(--color-neutral-light)',
          fontSize: '0.813rem',
          color: 'var(--color-neutral)',
          minWidth: '180px',
        }}>
          🔍 <span>Search</span>
        </div>
        <span style={{ fontSize: '1.1rem', cursor: 'pointer' }}>🔔</span>
        <div style={{
          width: '32px', height: '32px',
          background: 'linear-gradient(135deg, var(--color-secondary), var(--color-primary))',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 'bold', fontSize: '0.75rem',
        }}>Z</div>
      </div>
    </header>
  );
};
