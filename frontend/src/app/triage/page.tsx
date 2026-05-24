"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const mockCandidates = [
  { id: 1, name: 'Marcus Chen', role: 'Enterprise Systems Eng @ Meta', match: 96, category: 'PLATINUM FIT', status: 'pending', date: 'Oct 12, 2023' },
  { id: 2, name: 'Elena Rodriguez', role: 'Senior Dev @ Stripe', match: 88, category: 'PLATINUM FIT', status: 'pending', date: 'Oct 14, 2023' },
  { id: 3, name: 'Jordan Smith', role: 'Software Engineer @ Netflix', match: 74, category: 'GOLD FIT', status: 'pending', date: 'Oct 15, 2023' },
  { id: 4, name: 'Amara Okafor', role: 'Fullstack Lead @ Vercel', match: 62, category: 'SILVER FIT', status: 'pending', date: 'Oct 16, 2023' },
];

const getCategoryColor = (match: number) => {
  if (match > 80) return { bg: 'var(--color-success)', text: 'white' };
  if (match > 70) return { bg: 'var(--color-warning)', text: 'white' };
  return { bg: 'var(--color-neutral-light)', text: 'var(--color-neutral)' };
};

const getBarColor = (match: number) => {
  if (match > 80) return 'var(--color-success)';
  if (match > 70) return 'var(--color-warning)';
  return 'var(--color-error)';
};

export default function TriagePage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<any[]>(mockCandidates);
  const [totalCount, setTotalCount] = useState(124);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);

  useEffect(() => {
    async function fetchAnalyses() {
      try {
        const res = await fetch('http://localhost:8000/api/analyses');
        if (!res.ok) return;
        const data = await res.json();
        
        if (data && data.length > 0) {
          const getCategory = (score: number) => {
            if (score >= 80) return 'PLATINUM FIT';
            if (score >= 70) return 'GOLD FIT';
            if (score >= 50) return 'SILVER FIT';
            return 'BRONZE FIT';
          };

          const dbCandidates = data.map((a: any, i: number) => ({
            id: a.id || i,
            name: a.candidates?.name || 'Anonymous',
            role: a.job_descriptions?.title || 'Unknown Position',
            match: Math.round(a.match_score),
            category: getCategory(a.match_score),
            status: a.status || 'pending',
            date: new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            elite: a.elite_evaluation,
            ai_feedback: a.ai_feedback
          }));

          setCandidates([...dbCandidates, ...mockCandidates]);
          setTotalCount(dbCandidates.length + 124);
        }
      } catch (err) {
        console.log('Backend not available, using mock data');
      }
    }
    fetchAnalyses();
  }, []);

  const handleStatusUpdate = async (id: any, status: string) => {
    // Optimistic update
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    
    // If it's a mock candidate, just return
    if (typeof id === 'number') return;

    try {
      await fetch(`http://localhost:8000/api/analyses/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (status === 'shortlisted') {
        alert("Candidate shortlisted and moved to Interview Pipeline.");
      } else {
        alert("Candidate rejected. Automated rejection email dispatched.");
      }
    } catch (e) {
      console.error("Failed to update status");
    }
  };

  return (
    <div className="fade-in">
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
            RECRUITMENT &gt; SCREENING &gt; SENIOR SOFTWARE ENGINEER
          </div>
          <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-headline)', margin: 0, marginBottom: '0.25rem' }}>Candidate Screening</h1>
          <p style={{ color: 'var(--color-neutral)', fontSize: '0.813rem' }}>Screening 124 applicants for the Senior Software Engineer (Systems) position.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button style={{
            padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)',
            background: 'var(--color-white)', color: 'var(--color-primary)', fontWeight: 500, fontSize: '0.813rem',
            cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: '0.375rem',
          }}>📊 Export CSV</button>
          <button style={{
            padding: '0.5rem 1rem', borderRadius: '6px', border: 'none',
            background: 'var(--color-secondary)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.813rem',
            cursor: 'pointer', fontFamily: 'var(--font-body)',
          }}>⚡ AI Bulk Score</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'TOP MATCH RATE', value: '84%', sub: '↑ 15% vs avg', subColor: 'var(--color-success)' },
          { label: 'HIGH FIT CANDIDATES', value: '28', sub: '', subColor: '' },
          { label: 'AVG RESPONSE TIME', value: '1.4 Days', sub: '', subColor: '' },
          { label: 'DAYS TO FILL TARGET', value: '22 Days', sub: '', subColor: '' },
        ].map((stat, i) => (
          <div key={i} style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--color-neutral-light)' }}>
            <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.03em', marginBottom: '0.5rem' }}>{stat.label}</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-headline)', color: 'var(--color-primary)' }}>
              {stat.value}
              {stat.sub && <span style={{ fontSize: '0.75rem', color: stat.subColor, fontWeight: 500, marginLeft: '0.5rem' }}>{stat.sub}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Candidate Table */}
      <div style={{ background: 'var(--color-white)', borderRadius: '12px', border: '1px solid var(--color-neutral-light)', marginBottom: '1.5rem', overflow: 'hidden' }}>
        {/* Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem' }}>
            <div><span style={{ color: 'var(--color-neutral)' }}>FILTER BY:</span> <strong>Score: 80% - 100% ▾</strong></div>
            <div><span style={{ color: 'var(--color-neutral)' }}>TIER:</span> <strong>Platinum Fit ▾</strong></div>
          </div>
          <button style={{
            padding: '0.375rem 0.75rem', borderRadius: '6px', border: '1px solid var(--color-neutral-light)',
            background: 'transparent', color: 'var(--color-neutral)', fontWeight: 500, fontSize: '0.75rem',
            cursor: 'pointer', fontFamily: 'var(--font-body)',
          }}>Clear Filters</button>
        </div>

        {/* Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.813rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-neutral-light)' }}>
              <th style={{ padding: '0.875rem 1.5rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-neutral)', fontSize: '0.688rem', letterSpacing: '0.03em' }}>CANDIDATE NAME</th>
              <th style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-neutral)', fontSize: '0.688rem', letterSpacing: '0.03em' }}>MATCH SCORE</th>
              <th style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-neutral)', fontSize: '0.688rem', letterSpacing: '0.03em' }}>FIT CATEGORY</th>
              <th style={{ padding: '0.875rem 1rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-neutral)', fontSize: '0.688rem', letterSpacing: '0.03em' }}>APPLIED DATE</th>
              <th style={{ padding: '0.875rem 1.5rem', textAlign: 'right', fontWeight: 600, color: 'var(--color-neutral)', fontSize: '0.688rem', letterSpacing: '0.03em' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map(c => {
              const catColor = getCategoryColor(c.match);
              return (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--color-neutral-light)', transition: 'background 0.15s ease', cursor: 'pointer' }}
                  onClick={() => setSelectedCandidate(c)}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-neutral-lighter)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--color-neutral-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.75rem', color: 'var(--color-primary)' }}>
                        {c.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{c.name}</div>
                        <div style={{ color: 'var(--color-neutral)', fontSize: '0.75rem' }}>{c.role}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '80px', height: '6px', background: 'var(--color-neutral-light)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${c.match}%`, height: '100%', background: getBarColor(c.match), borderRadius: '3px', transition: 'width 0.5s ease' }}></div>
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{c.match}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      fontSize: '0.688rem', fontWeight: 700, padding: '0.25rem 0.5rem', borderRadius: '4px',
                      background: catColor.bg, color: catColor.text, letterSpacing: '0.03em',
                    }}>{c.category}</span>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--color-neutral)' }}>{c.date}</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    {c.status === 'rejected' ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-error)' }}>Rejected</span>
                    ) : c.status === 'shortlisted' ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-success)' }}>Shortlisted</span>
                    ) : (
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(c.id, 'rejected'); }} style={{
                          padding: '0.375rem 0.75rem', borderRadius: '6px', border: '1px solid var(--color-error)',
                          background: 'transparent', color: 'var(--color-error)', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer'
                        }}>Reject</button>
                        <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(c.id, 'shortlisted'); }} style={{
                          padding: '0.375rem 0.75rem', borderRadius: '6px', border: 'none',
                          background: 'var(--color-success)', color: 'white', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer'
                        }}>Shortlist</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.5rem', borderTop: '1px solid var(--color-neutral-light)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral)' }}>Showing {candidates.length} of {totalCount} candidates</span>
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-neutral)', cursor: 'pointer' }}>Previous</span>
            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', background: 'var(--color-primary)', color: 'white', fontWeight: 600, cursor: 'pointer' }}>1</span>
            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-neutral)', cursor: 'pointer' }}>2</span>
            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-neutral)', cursor: 'pointer' }}>3</span>
            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-neutral)', cursor: 'pointer' }}>Next</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Sourcing Trends + Next Steps */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* AI Sourcing Trends */}
        <div style={{ background: 'var(--color-white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--color-neutral-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-secondary)' }}></div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>AI SOURCING TRENDS</h3>
          </div>
          <p style={{ fontSize: '0.813rem', color: 'var(--color-foreground)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
            Candidates with <strong style={{ color: 'var(--color-secondary)' }}>React experience</strong> are scoring 24% higher on system design assessments. Consider prioritizing the &quot;Cloud Native&quot; segment for their portfolio.
          </p>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>View full analysis →</span>
        </div>

        {/* Next Steps */}
        <div style={{ background: 'linear-gradient(135deg, var(--color-primary), #2a3f52)', borderRadius: '12px', padding: '1.5rem', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.688rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.5rem', opacity: 0.7 }}>NEXT STEPS</div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '0.75rem' }}>
              System recommends initiating interviews for top 5 candidates by EOD tomorrow to maintain hiring momentum.
            </p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <button style={{
              padding: '0.625rem 1.25rem', borderRadius: '6px', background: 'var(--color-secondary)', color: 'var(--color-primary)',
              fontWeight: 600, fontSize: '0.75rem', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)',
            }}>Schedule AI →</button>
            {/* Mini chart */}
            <div style={{ position: 'relative', width: '60px', height: '60px' }}>
              <svg width="60" height="60" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="5" />
                <circle cx="30" cy="30" r="24" fill="none" stroke="var(--color-secondary)" strokeWidth="5"
                  strokeDasharray={`${2 * Math.PI * 24}`} strokeDashoffset={`${2 * Math.PI * 24 * (1 - 0.76)}`} strokeLinecap="round" />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.75rem', fontWeight: 700 }}>76%</div>
            </div>
          </div>
        </div>
      </div>

      {/* CANDIDATE ELITE EVALUATION MODAL */}
      {selectedCandidate && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(10, 15, 25, 0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setSelectedCandidate(null)}>
          <div style={{
            background: 'var(--color-white)', borderRadius: '12px', width: '90%', maxWidth: '900px',
            maxHeight: '90vh', overflowY: 'auto', padding: '2rem', boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
          }} onClick={e => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-headline)', color: 'var(--color-primary)', margin: 0 }}>{selectedCandidate.name}</h2>
                <div style={{ color: 'var(--color-neutral)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{selectedCandidate.role}</div>
              </div>
              <button onClick={() => setSelectedCandidate(null)} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-neutral)' }}>&times;</button>
            </div>

            {selectedCandidate.elite ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Left Column */}
                <div>
                  <div style={{ background: 'var(--color-primary)', borderRadius: '12px', padding: '1.5rem', color: 'white', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>OVERALL SCORE</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>{selectedCandidate.elite.overall_score}/100</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>RECOMMENDATION</span>
                      <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                        {selectedCandidate.elite.hire_recommendation}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '0.875rem', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '0.75rem', borderBottom: '1px solid var(--color-neutral-light)', paddingBottom: '0.5rem' }}>RECRUITER SUMMARY</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-foreground)', lineHeight: 1.6 }}>
                      {selectedCandidate.elite.recruiter_summary}
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>EXACT MATCH</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.skill_match_score}/20</div>
                    </div>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>SEMANTIC MATCH</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.semantic_match_score}/25</div>
                    </div>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>EXPERIENCE</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.experience_score}/20</div>
                    </div>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>ACHIEVEMENTS</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.achievement_score}/15</div>
                    </div>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>TRAJECTORY</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.career_score}/10</div>
                    </div>
                    <div style={{ background: 'var(--color-neutral-lighter)', padding: '1rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', marginBottom: '0.25rem' }}>EDUCATION/RISK</div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-primary)' }}>{selectedCandidate.elite.education_score + selectedCandidate.elite.risk_score}/10</div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '0.875rem', color: 'var(--color-success)', fontWeight: 700, marginBottom: '0.5rem' }}>TOP STRENGTHS</h3>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.813rem', color: 'var(--color-foreground)', lineHeight: 1.6 }}>
                      {selectedCandidate.elite.top_strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '0.875rem', color: 'var(--color-warning)', fontWeight: 700, marginBottom: '0.5rem' }}>TOP GAPS</h3>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.813rem', color: 'var(--color-foreground)', lineHeight: 1.6 }}>
                      {selectedCandidate.elite.top_gaps?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '0.875rem', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '0.5rem' }}>SKILL MATCHING</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {selectedCandidate.elite.matched_skills?.map((s: string, i: number) => (
                        <span key={`m-${i}`} style={{ padding: '0.25rem 0.5rem', background: 'var(--color-success-light)', color: 'var(--color-success)', borderRadius: '4px', fontSize: '0.688rem', fontWeight: 600 }}>{s}</span>
                      ))}
                      {selectedCandidate.elite.transferable_skills?.map((s: string, i: number) => (
                        <span key={`t-${i}`} style={{ padding: '0.25rem 0.5rem', background: 'var(--color-secondary-light)', color: 'var(--color-secondary)', borderRadius: '4px', fontSize: '0.688rem', fontWeight: 600 }}>{s} (Transferable)</span>
                      ))}
                      {selectedCandidate.elite.missing_skills?.map((s: string, i: number) => (
                        <span key={`x-${i}`} style={{ padding: '0.25rem 0.5rem', background: 'var(--color-error-light)', color: 'var(--color-error)', borderRadius: '4px', fontSize: '0.688rem', fontWeight: 600 }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  {selectedCandidate.elite.risk_flags && selectedCandidate.elite.risk_flags.length > 0 && (
                    <div style={{ background: 'var(--color-error-light)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--color-error)' }}>
                      <h3 style={{ fontSize: '0.875rem', color: 'var(--color-error)', fontWeight: 700, margin: '0 0 0.5rem 0' }}>RISK FLAGS DETECTED</h3>
                      <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.813rem', color: 'var(--color-error)', lineHeight: 1.6 }}>
                        {selectedCandidate.elite.risk_flags.map((s: string, i: number) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-neutral)' }}>
                {selectedCandidate.ai_feedback || "No Elite AI evaluation found for this candidate. They were likely evaluated using the legacy system."}
              </div>
            )}
            
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--color-neutral-light)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => { handleStatusUpdate(selectedCandidate.id, 'rejected'); setSelectedCandidate(null); }} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--color-error)', background: 'transparent', color: 'var(--color-error)', fontWeight: 600, cursor: 'pointer' }}>Reject Candidate</button>
              <button onClick={() => { handleStatusUpdate(selectedCandidate.id, 'shortlisted'); setSelectedCandidate(null); }} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', background: 'var(--color-success)', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Shortlist Candidate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
