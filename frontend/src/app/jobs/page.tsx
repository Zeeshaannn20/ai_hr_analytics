"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/jobs');
      if (res.ok) {
        setJobs(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch jobs");
    }
  };

  const handleCreate = async () => {
    if (!title || !description) return alert("Title and description are required");
    setIsCreating(true);
    try {
      const res = await fetch('http://localhost:8000/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        fetchJobs();
      }
    } catch (e) {
      alert("Failed to create job");
    }
    setIsCreating(false);
  };

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/portal/${slug}`;
    navigator.clipboard.writeText(url);
    alert(`Portal link copied: ${url}`);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
            RECRUITMENT &gt; JOB POSITIONS
          </div>
          <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-headline)', margin: 0, marginBottom: '0.25rem' }}>Job Positions</h1>
          <p style={{ color: 'var(--color-neutral)', fontSize: '0.813rem' }}>Create roles and generate candidate upload portals.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        {/* Create Job Form */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)', height: 'fit-content' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>Create New Job</h3>
          
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>JOB TITLE</label>
            <input 
              value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.813rem' }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>JOB DESCRIPTION</label>
            <textarea 
              value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the full job requirements here..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.813rem', height: '150px', resize: 'vertical' }}
            />
          </div>

          <button onClick={handleCreate} disabled={isCreating} style={{
            width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none',
            background: 'var(--color-secondary)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.813rem',
            cursor: isCreating ? 'not-allowed' : 'pointer', opacity: isCreating ? 0.7 : 1
          }}>
            {isCreating ? 'Creating...' : 'Create Role & Generate Link'}
          </button>
        </div>

        {/* Jobs List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {jobs.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-neutral)', background: 'var(--color-white)', borderRadius: '12px', border: '1px dashed var(--color-neutral-light)' }}>
              No job positions created yet.
            </div>
          ) : (
            jobs.map(job => (
              <div key={job.id} style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--color-primary)' }}>{job.title}</h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral)', marginTop: '0.25rem' }}>
                      Created {new Date(job.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.688rem', fontWeight: 700, padding: '0.25rem 0.5rem', borderRadius: '4px', background: 'var(--color-success-light)', color: 'var(--color-success)' }}>
                    {job.status.toUpperCase()}
                  </span>
                </div>
                
                <p style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1.5rem' }}>
                  {job.description}
                </p>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => copyLink(job.slug)} style={{
                    padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)',
                    background: 'var(--color-white)', color: 'var(--color-primary)', fontWeight: 500, fontSize: '0.813rem', cursor: 'pointer'
                  }}>
                    🔗 Copy Portal Link
                  </button>
                  <Link href={`/triage?job=${job.id}`} style={{
                    padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', textDecoration: 'none',
                    background: 'var(--color-primary)', color: 'white', fontWeight: 500, fontSize: '0.813rem', cursor: 'pointer', display: 'inline-block'
                  }}>
                    View Candidates →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
