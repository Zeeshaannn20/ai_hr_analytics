"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function CandidateDashboard() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  
  const [resumeText, setResumeText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [applyingTo, setApplyingTo] = useState<string | null>(null);
  
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/auth/login');
      return;
    }
    setUser(session.user);
    fetchData(session.user.id, session.user.email || '');
  };

  const fetchData = async (authId: string, email: string) => {
    // 1. Fetch Profile
    try {
      const res = await fetch(`http://localhost:8000/api/candidate/profile/${authId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setResumeText(data.resume_text || '');
        fetchApplications(data.id);
      }
    } catch (e) {
      console.log("No profile yet");
    }

    // 2. Fetch Jobs
    try {
      const jRes = await fetch('http://localhost:8000/api/jobs');
      if (jRes.ok) setJobs(await jRes.json());
    } catch (e) {
      console.error("Failed to fetch jobs");
    }
  };

  const fetchApplications = async (candidateId: string) => {
    // In a real app we'd have a specific endpoint: /api/candidate/applications/{id}
    // For now we use the general one and filter, or just fetch via Supabase directly
    const { data } = await supabase.from('analyses')
      .select('*, job_descriptions(*)')
      .eq('candidate_id', candidateId)
      .order('created_at', { ascending: false });
    
    if (data) setApplications(data);
  };

  const handleSaveProfile = async () => {
    if (!resumeText) return alert("Please enter your resume text");
    setIsSaving(true);
    try {
      const res = await fetch('http://localhost:8000/api/candidate/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_id: user.id,
          name: user.user_metadata?.full_name || 'Candidate',
          email: user.email,
          resume_text: resumeText
        })
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        alert("Profile saved successfully!");
      }
    } catch (e) {
      alert("Failed to save profile");
    }
    setIsSaving(false);
  };

  const handleApply = async (jobId: string) => {
    if (!profile) return alert("Please save your resume profile first before applying.");
    
    // Check if already applied
    if (applications.some(a => a.jd_id === jobId)) {
      return alert("You have already applied for this role.");
    }

    setApplyingTo(jobId);
    try {
      const res = await fetch('http://localhost:8000/api/analyze/saved-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_id: profile.id,
          jd_id: jobId
        })
      });
      
      if (res.ok) {
        alert("Application submitted successfully!");
        fetchApplications(profile.id);
      } else {
        alert("Failed to apply");
      }
    } catch (e) {
      alert("Error applying");
    }
    setApplyingTo(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  if (!user) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)' }}>
      {/* Top Nav */}
      <div style={{ background: 'var(--color-primary)', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: 'var(--color-secondary)', fontWeight: 800, fontSize: '1.25rem', fontFamily: 'var(--font-headline)' }}>
          TalentPulse <span style={{ color: 'white', fontWeight: 400 }}>Candidate Panel</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ color: 'white', fontSize: '0.875rem' }}>{user.email}</span>
          <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid var(--color-neutral)', color: 'white', padding: '0.5rem 1rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Left Column: Profile */}
        <div>
          <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
            <h2 style={{ fontSize: '1.125rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', marginBottom: '1rem' }}>My Resume Profile</h2>
            <p style={{ fontSize: '0.813rem', color: 'var(--color-neutral)', marginBottom: '1.5rem' }}>
              Save your resume here. Once saved, you can apply to any open role with a single click.
            </p>
            
            <textarea 
              value={resumeText} 
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your full resume text here..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)', fontSize: '0.813rem', height: '300px', resize: 'vertical', marginBottom: '1rem' }}
            />

            <button onClick={handleSaveProfile} disabled={isSaving} style={{
              width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none',
              background: 'var(--color-secondary)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.813rem',
              cursor: isSaving ? 'not-allowed' : 'pointer', opacity: isSaving ? 0.7 : 1
            }}>
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>

        {/* Right Column: Jobs & Applications */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Applications */}
          <div>
            <h2 style={{ fontSize: '1.125rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', marginBottom: '1rem' }}>My Applications</h2>
            {applications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--color-white)', borderRadius: '12px', border: '1px dashed var(--color-neutral-light)', color: 'var(--color-neutral)', fontSize: '0.875rem' }}>
                You haven't applied to any roles yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {applications.map(app => (
                  <div key={app.id} style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--color-neutral-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{app.job_descriptions?.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral)', marginTop: '0.25rem' }}>Applied {new Date(app.created_at).toLocaleDateString()}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        fontSize: '0.75rem', fontWeight: 600, padding: '0.25rem 0.75rem', borderRadius: '1rem',
                        background: app.status === 'rejected' ? 'var(--color-error)' : app.status === 'shortlisted' ? 'var(--color-success)' : 'var(--color-neutral-light)',
                        color: app.status === 'rejected' || app.status === 'shortlisted' ? 'white' : 'var(--color-primary)'
                      }}>
                        {app.status.toUpperCase()}
                      </span>
                      {app.interview_stage && <div style={{ fontSize: '0.75rem', color: 'var(--color-secondary)', fontWeight: 600, marginTop: '0.25rem' }}>Stage: {app.interview_stage}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Jobs */}
          <div>
            <h2 style={{ fontSize: '1.125rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', marginBottom: '1rem' }}>Open Roles</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {jobs.map(job => {
                const hasApplied = applications.some(a => a.jd_id === job.id);
                return (
                  <div key={job.id} style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>{job.title}</h3>
                      <p style={{ fontSize: '0.813rem', color: 'var(--color-neutral)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1rem' }}>
                        {job.description}
                      </p>
                    </div>
                    
                    <button 
                      onClick={() => handleApply(job.id)} 
                      disabled={hasApplied || applyingTo === job.id || !profile} 
                      style={{
                        width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)',
                        background: hasApplied ? 'var(--color-neutral-lighter)' : 'var(--color-primary)', 
                        color: hasApplied ? 'var(--color-neutral)' : 'white', 
                        fontWeight: 600, fontSize: '0.813rem',
                        cursor: (hasApplied || applyingTo === job.id || !profile) ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {hasApplied ? 'Applied ✓' : applyingTo === job.id ? 'Applying...' : !profile ? 'Save Profile to Apply' : '1-Click Apply'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
