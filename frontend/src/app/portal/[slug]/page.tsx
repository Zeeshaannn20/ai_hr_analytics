"use client";

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function CandidatePortal() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function fetchJob() {
      try {
        const res = await fetch(`http://localhost:8000/api/jobs/${slug}`);
        if (res.ok) {
          setJob(await res.json());
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchJob();
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (!resumeText && !file)) return alert("Name and either a resume file or text are required.");
    
    setIsSubmitting(true);
    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append('candidate_name', name);
        formData.append('resume_file', file);
        formData.append('jd_text', job.description);
        formData.append('jd_title', job.title);

        res = await fetch('http://localhost:8000/api/analyze/file', {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch('http://localhost:8000/api/analyze/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidate_name: name,
            resume_text: resumeText,
            jd_text: job.description,
            jd_title: job.title
          })
        });
      }
      
      if (res.ok) {
        setSubmitted(true);
      } else {
        alert("Submission failed. Please try again.");
      }
    } catch (err) {
      alert("Submission error.");
    }
    setIsSubmitting(false);
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading portal...</div>;

  if (!job) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--background)' }}>
      <h1 style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>Position Not Found</h1>
      <p style={{ color: 'var(--color-neutral)' }}>The link you used is invalid or the position has been closed.</p>
    </div>
  );

  if (submitted) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--background)', animation: 'fadeIn 0.5s ease' }}>
      <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
        <span style={{ color: 'white', fontSize: '2rem' }}>✓</span>
      </div>
      <h1 style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>Application Submitted</h1>
      <p style={{ color: 'var(--color-neutral)', textAlign: 'center', maxWidth: '400px' }}>
        Thank you for applying to the <strong>{job.title}</strong> position. Our team will review your application and get back to you soon.
      </p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)', padding: '3rem 1rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            width: '48px', height: '48px', background: 'var(--color-primary)', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem'
          }}>
            <span style={{ color: 'var(--color-secondary)', fontWeight: 800, fontSize: '1.5rem', fontFamily: 'var(--font-headline)' }}>T</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
            Apply for {job.title}
          </h1>
          <p style={{ color: 'var(--color-neutral)', fontSize: '1rem' }}>TalentPulse Recruiting Portal</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* JD Summary */}
          <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--color-neutral-light)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--color-primary)' }}>Role Requirements</h3>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-foreground)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {job.description}
            </div>
          </div>

          {/* Application Form */}
          <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--color-neutral-light)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Submit Your Application</h3>
            
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>FULL NAME</label>
                <input 
                  required value={name} onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>EMAIL ADDRESS</label>
                <input 
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', marginBottom: '0.5rem' }}>RESUME (PDF UPLOAD OR PASTE TEXT)</label>
                
                <div style={{ marginBottom: '1rem', padding: '1rem', border: '1px dashed var(--color-neutral)', borderRadius: '6px', textAlign: 'center', background: 'var(--color-neutral-lighter)' }}>
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    style={{ fontSize: '0.875rem' }}
                  />
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-neutral)', marginTop: '0.5rem', marginBottom: 0 }}>Upload PDF file (max 5MB)</p>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--color-neutral)', fontSize: '0.875rem', fontWeight: 600 }}>OR</div>
                
                <textarea 
                  value={resumeText} onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content here..."
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.875rem', height: '120px', resize: 'vertical' }}
                />
              </div>

              <button type="submit" disabled={isSubmitting} style={{
                width: '100%', padding: '1rem', borderRadius: '8px', border: 'none',
                background: 'var(--color-secondary)', color: 'var(--color-primary)', fontWeight: 700, fontSize: '1rem',
                cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1,
                transition: 'all 0.2s ease', boxShadow: '0 4px 12px rgba(45, 212, 191, 0.2)'
              }}>
                {isSubmitting ? 'Analyzing & Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
