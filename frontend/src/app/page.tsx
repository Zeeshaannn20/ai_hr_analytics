"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [jdText, setJdText] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const router = useRouter();

  const handleAnalyze = async () => {
    if (!jdText || !resumeText) {
      alert("Please provide both Resume and Job Description");
      return;
    }
    
    setIsLoading(true);
    setProcessingStep(0);

    // Simulate step progression
    const stepTimer1 = setTimeout(() => setProcessingStep(1), 1500);
    const stepTimer2 = setTimeout(() => setProcessingStep(2), 3500);
    
    try {
      const response = await fetch('http://localhost:8000/api/analyze/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_text: resumeText, jd_text: jdText }),
      });
      
      if (!response.ok) throw new Error("Failed to analyze");
      const data = await response.json();
      
      sessionStorage.setItem('analysisResult', JSON.stringify({
        ...data, jdText, resumeText: data.extracted_text || resumeText
      }));
      
      // Wait for animation to finish before navigating
      setTimeout(() => {
        clearTimeout(stepTimer1);
        clearTimeout(stepTimer2);
        router.push('/report');
      }, 1000);
    } catch (error) {
      console.error(error);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      alert("Error during analysis. Make sure the backend is running on port 8000.");
      setIsLoading(false);
    }
  };

  // Processing View
  if (isLoading) {
    const steps = [
      { label: 'Extracting text from Resume...', status: processingStep >= 1 ? 'done' : processingStep === 0 ? 'active' : 'pending' },
      { label: 'Mapping semantic similarities...', status: processingStep >= 2 ? 'done' : processingStep === 1 ? 'active' : 'pending' },
      { label: 'Generating recruiter-grade feedback...', status: processingStep === 2 ? 'active' : 'pending' },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 140px)', animation: 'fadeIn 0.5s ease-out' }}>
        {/* Animated Circle */}
        <div style={{ position: 'relative', width: '160px', height: '160px', marginBottom: '2.5rem' }}>
          <svg width="160" height="160" style={{ animation: 'spin 3s linear infinite' }}>
            <circle cx="80" cy="80" r="70" fill="none" stroke="var(--color-neutral-light)" strokeWidth="3" />
            <circle cx="80" cy="80" r="70" fill="none" stroke="var(--color-secondary)" strokeWidth="3"
              strokeDasharray="440" strokeDashoffset="330" strokeLinecap="round" />
          </svg>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="1.5">
              <path d="M9 12h6M12 9v6M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-headline)', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>Analyzing Candidate Fit</h2>
        <p style={{ color: 'var(--color-neutral)', textAlign: 'center', maxWidth: '460px', fontSize: '0.875rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>
          Our AI is currently performing a multi-layered semantic evaluation of the resume against the job requirements.
        </p>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: '420px' }}>
          {steps.map((step, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.875rem 1.25rem',
              borderRadius: '10px',
              background: step.status === 'active' ? 'var(--color-white)' : step.status === 'done' ? 'var(--color-white)' : 'transparent',
              border: step.status === 'active' ? '1px solid var(--color-secondary)' : step.status === 'done' ? '1px solid var(--color-neutral-light)' : '1px solid transparent',
              boxShadow: step.status === 'active' ? '0 2px 8px rgba(45, 212, 191, 0.15)' : 'none',
              animation: step.status !== 'pending' ? `slideIn 0.3s ease-out ${i * 0.15}s both` : 'none',
              opacity: step.status === 'pending' ? 0.4 : 1,
            }}>
              {step.status === 'done' ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ color: 'white', fontSize: '0.75rem' }}>✓</span>
                </div>
              ) : step.status === 'active' ? (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--color-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white' }}></div>
                </div>
              ) : (
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px dashed var(--color-neutral-light)', flexShrink: 0 }}></div>
              )}
              <div>
                <span style={{ fontSize: '0.875rem', fontWeight: step.status === 'active' ? 600 : 400, color: step.status === 'pending' ? 'var(--color-neutral)' : 'var(--color-primary)' }}>
                  {step.label}
                </span>
                {step.status === 'done' && <span style={{ fontSize: '0.7rem', color: 'var(--color-success)', marginLeft: '0.5rem', fontWeight: 600 }}>COMPLETED</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Quote */}
        <div style={{ marginTop: '2.5rem', padding: '1rem 1.5rem', background: 'var(--color-neutral-lighter)', borderRadius: '8px', borderLeft: '3px solid var(--color-secondary)', maxWidth: '500px' }}>
          <p style={{ fontSize: '0.813rem', color: 'var(--color-neutral)', fontStyle: 'italic', lineHeight: 1.5 }}>
            &quot;The system is currently identifying 14 specific technical skill matches and cross-referencing industry certifications for validation.&quot;
          </p>
        </div>
      </div>
    );
  }

  // Main Form
  return (
    <div className="fade-in">
      <h1 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-headline)', marginBottom: '0.25rem' }}>Resume Feedback Engine</h1>
      <p style={{ color: 'var(--color-neutral)', marginBottom: '2rem', fontSize: '0.875rem' }}>Paste details or upload files to analyze role fit and technical alignment using AI.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Resume Input Card */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <span style={{ fontSize: '1rem' }}>📄</span> Resume Input
            </h3>
            <span style={{ fontSize: '0.688rem', background: 'var(--color-secondary)', color: 'var(--color-primary)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.03em' }}>MANDATORY</span>
          </div>
          <textarea 
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste candidate resume text here..."
            style={{
              width: '100%', height: '280px', padding: '1rem', 
              border: '1px dashed var(--color-neutral-light)', borderRadius: '8px',
              fontFamily: 'var(--font-body)', resize: 'none', fontSize: '0.813rem',
              background: 'var(--color-neutral-lighter)',
              outline: 'none', color: 'var(--color-foreground)',
              transition: 'border-color 0.2s ease',
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--color-secondary)'}
            onBlur={(e) => e.currentTarget.style.borderColor = 'var(--color-neutral-light)'}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--color-neutral)' }}>
            <span>Drag & Drop PDF</span>
            <span style={{ color: 'var(--color-secondary)', fontWeight: 600, cursor: 'pointer' }}>Import from URL</span>
          </div>
        </div>
        
        {/* Job Description Card */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <span style={{ fontSize: '1rem' }}>💼</span> Job Description
            </h3>
            <span style={{ fontSize: '0.688rem', background: 'var(--color-neutral-lighter)', color: 'var(--color-neutral)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 600, letterSpacing: '0.03em' }}>AUTO-FILL AVAILABLE</span>
          </div>
          <textarea 
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the target job description or core requirements here..."
            style={{
              width: '100%', height: '280px', padding: '1rem', 
              border: '1px solid var(--color-neutral-light)', borderRadius: '8px',
              fontFamily: 'var(--font-body)', resize: 'none', fontSize: '0.813rem',
              outline: 'none', color: 'var(--color-foreground)',
              transition: 'border-color 0.2s ease',
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--color-secondary)'}
            onBlur={(e) => e.currentTarget.style.borderColor = 'var(--color-neutral-light)'}
          />
        </div>
      </div>
      
      {/* Score Presentation Section */}
      <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1rem 1.5rem', border: '1px solid var(--color-neutral-light)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral)' }}>
          <strong style={{ color: 'var(--color-primary)' }}>AI-POWERED RESUME ANALYSIS</strong> • Result will include match score, skill gaps, and recruiter-grade feedback
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button onClick={handleAnalyze} style={{
          padding: '0.875rem 2.5rem',
          borderRadius: '8px',
          background: 'var(--color-secondary)',
          color: 'var(--color-primary)',
          fontWeight: 700,
          fontSize: '0.938rem',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'var(--font-body)',
          transition: 'all 0.2s ease',
          boxShadow: '0 2px 8px rgba(45, 212, 191, 0.3)',
        }}>
          Analyze Fit
        </button>
      </div>

      {/* How it works section */}
      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>SCORE PRESENTATION</div>
          <p style={{ fontSize: '0.813rem', color: 'var(--color-neutral)', lineHeight: 1.6 }}>
            Results are presented with an intuitive match score ring, color-coded skill analysis, and actionable AI feedback organized into clear sections.
          </p>
        </div>
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)' }}></div>
            <span style={{ fontSize: '0.813rem', fontWeight: 600, color: 'var(--color-primary)' }}>How it works</span>
          </div>
          <p style={{ fontSize: '0.813rem', color: 'var(--color-neutral)', lineHeight: 1.6 }}>
            Our intelligent feedback engine compares semantic clusters in the resume against the role&apos;s JD expectations. It identifies &quot;Match&quot; and &quot;Adjacent Fit&quot; correlations and translates into the AI-led report.
          </p>
        </div>
      </div>
    </div>
  );
}
