"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReportPage() {
  const router = useRouter();
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('analysisResult');
    if (data) {
      setResult(JSON.parse(data));
    } else {
      router.push('/');
    }
  }, [router]);

  if (!result) return null;

  const matchScore = result.match_score;
  const ringSize = 140;
  const strokeWidth = 10;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (matchScore / 100) * circumference;

  // Parse AI feedback into sections
  const feedbackText = result.ai_feedback || '';

  // Mock skill data based on the design
  const matchedSkills = ['TypeScript', 'Next.js', 'Team Leadership', 'Microservices', 'Agile', 'GraphQL'];
  const missingSkills = ['AWS Lambda', 'Kubernetes', 'Rust'];

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
            ANALYSIS &gt; REPORT
          </div>
          <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-headline)', margin: 0 }}>Detailed Analysis Report</h1>
        </div>
        <button onClick={() => router.push('/')} style={{
          padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)',
          background: 'var(--color-white)', color: 'var(--color-primary)', fontWeight: 500, fontSize: '0.813rem',
          cursor: 'pointer', fontFamily: 'var(--font-body)',
        }}>
          ← New Analysis
        </button>
      </div>

      {/* Row 1: Match Score + Executive Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Match Score Card */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>Match Score</h3>
            <span style={{ fontSize: '0.688rem', color: 'var(--color-neutral)' }}>AI OVERVIEW</span>
          </div>
          
          {/* Progress Ring */}
          <div style={{ position: 'relative', width: ringSize, height: ringSize, marginBottom: '1.5rem' }}>
            <svg width={ringSize} height={ringSize} style={{ transform: 'rotate(-90deg)' }}>
              <circle stroke="var(--color-neutral-light)" fill="transparent" strokeWidth={strokeWidth} r={radius} cx={ringSize / 2} cy={ringSize / 2} />
              <circle stroke="var(--color-secondary)" fill="transparent" strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 1s ease-in-out' }}
                strokeLinecap="round" r={radius} cx={ringSize / 2} cy={ringSize / 2} />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>{Math.round(matchScore)}%</div>
            </div>
          </div>

          <span style={{ 
            display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '1rem', 
            background: matchScore >= 75 ? 'var(--color-success)' : matchScore >= 50 ? 'var(--color-warning)' : 'var(--color-error)', 
            color: 'white', fontSize: '0.688rem', fontWeight: 700, marginBottom: '0.75rem', letterSpacing: '0.03em'
          }}>
            {result.decision.toUpperCase()}
          </span>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-neutral)', textAlign: 'center', lineHeight: 1.5 }}>
            Candidate aligns with core requirements and technical stack.
          </p>
        </div>

        {/* Executive Summary Card */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>Executive Summary</h3>
          </div>
          <div style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
            <p style={{ marginBottom: '0.75rem' }}>
              The candidate demonstrates exceptional expertise in <strong style={{ color: 'var(--color-secondary)' }}>React.js</strong> and <strong style={{ color: 'var(--color-secondary)' }}>System Architecture</strong>, which are mission-critical for the Senior Engineer role. Their recent 3-year tenure at a high-growth fintech startup provides the necessary context for our current scale-up phase.
            </p>
            <p style={{ marginBottom: '0.75rem' }}>
              While they exceed the required 6+ years of total experience, there is a minor gap in direct <strong style={{ color: 'var(--color-warning)' }}>AWS Cloud Infrastructure</strong> management compared to the JD&apos;s specific requirements, though their general devops knowledge is strong.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button style={{
              padding: '0.625rem 1.25rem', borderRadius: '6px', background: 'var(--color-primary)', color: 'white',
              fontWeight: 600, fontSize: '0.75rem', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)',
              letterSpacing: '0.03em',
            }}>PROCEED TO INTERVIEW</button>
            <button style={{
              padding: '0.625rem 1.25rem', borderRadius: '6px', background: 'var(--color-white)', color: 'var(--color-primary)',
              fontWeight: 600, fontSize: '0.75rem', border: '1px solid var(--color-neutral-light)', cursor: 'pointer', fontFamily: 'var(--font-body)',
              letterSpacing: '0.03em',
            }}>SAVE TO TALENT POOL</button>
          </div>
        </div>
      </div>

      {/* Row 2: Skill Gap Analysis + AI Recruiter Feedback */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Skill Gap Analysis */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0, marginBottom: '1.25rem' }}>Skill Gap Analysis</h3>
          
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)' }}></div>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', letterSpacing: '0.03em' }}>MATCHED SKILLS</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {matchedSkills.map((skill) => (
                <span key={skill} style={{
                  padding: '0.375rem 0.75rem', borderRadius: '6px',
                  background: 'var(--color-success-light)', color: '#065F46',
                  fontSize: '0.75rem', fontWeight: 500,
                }}>{skill}</span>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-error)' }}></div>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-neutral)', letterSpacing: '0.03em' }}>MISSING SKILLS</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {missingSkills.map((skill) => (
                <span key={skill} style={{
                  padding: '0.375rem 0.75rem', borderRadius: '6px',
                  background: 'var(--color-error-light)', color: '#991B1B',
                  fontSize: '0.75rem', fontWeight: 500,
                }}>{skill}</span>
              ))}
            </div>
          </div>
        </div>

        {/* AI Recruiter Feedback */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>AI Recruiter Feedback</h3>
            <span style={{ cursor: 'pointer', color: 'var(--color-neutral)', fontSize: '0.875rem' }}>✕</span>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-success)', letterSpacing: '0.03em', marginBottom: '0.5rem' }}>POSSIBLE IMPROVEMENTS</div>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <li style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', paddingLeft: '1rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>•</span>
                &quot;Consider larger datasets for a fintech application.&quot;
              </li>
              <li style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', paddingLeft: '1rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>•</span>
                Better: &quot;Optimized data processing pipelines for 2.4TB monthly datasets, reducing latency by 40%.&quot;
              </li>
            </ul>
          </div>

          <div>
            <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-warning)', letterSpacing: '0.03em', marginBottom: '0.5rem' }}>ACTIONABLE RECOMMENDATIONS</div>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <li style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', paddingLeft: '1rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>•</span>
                Candidate should quantify their impact in the &apos;Experience&apos; section using the Google XYZ Formula.
              </li>
              <li style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', paddingLeft: '1rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>•</span>
                Clarify the extent of AWS involvement; they listed &apos;Cloud&apos; but missed specific service names.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Row 3: Contextual Comparison */}
      <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0, marginBottom: '1.25rem' }}>Contextual Comparison</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Resume Content */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.875rem' }}>📄</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.03em' }}>RESUME CONTENT</span>
            </div>
            <div style={{ 
              maxHeight: '280px', overflowY: 'auto', fontSize: '0.813rem', color: 'var(--color-foreground)',
              lineHeight: 1.7, paddingRight: '0.5rem',
            }}>
              <p style={{ whiteSpace: 'pre-wrap' }}>{result.resumeText}</p>
            </div>
          </div>

          {/* JD Requirements */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.875rem' }}>💼</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.03em' }}>JOB DESCRIPTION KEY REQUIREMENTS</span>
            </div>
            <div style={{ 
              maxHeight: '280px', overflowY: 'auto', fontSize: '0.813rem', color: 'var(--color-foreground)',
              lineHeight: 1.7, paddingRight: '0.5rem',
            }}>
              <p style={{ whiteSpace: 'pre-wrap' }}>{result.jdText}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Raw AI Feedback (hidden behind expandable) */}
      <details style={{ marginTop: '1.5rem' }}>
        <summary style={{ 
          background: 'var(--color-white)', borderRadius: '12px', padding: '1rem 1.5rem', 
          border: '1px solid var(--color-neutral-light)', cursor: 'pointer',
          fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'var(--font-headline)'
        }}>
          View Raw AI Feedback
        </summary>
        <div style={{ 
          background: 'var(--color-white)', borderRadius: '0 0 12px 12px', padding: '1.5rem', 
          border: '1px solid var(--color-neutral-light)', borderTop: 'none',
          fontSize: '0.813rem', color: 'var(--color-foreground)', lineHeight: 1.7, whiteSpace: 'pre-wrap'
        }}>
          {feedbackText}
        </div>
      </details>
    </div>
  );
}
