"use client";

import React, { useState, useEffect } from 'react';

const STAGES = ['shortlisted', 'technical', 'hr', 'final', 'offered'];
const STAGE_LABELS: Record<string, string> = {
  'shortlisted': 'Shortlisted',
  'technical': 'Technical Interview',
  'hr': 'HR Round',
  'final': 'Final Interview',
  'offered': 'Offer Extended'
};

export default function PipelinePage() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPipeline();
  }, []);

  const fetchPipeline = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/analyses');
      if (res.ok) {
        const data = await res.json();
        // Filter only those who are shortlisted or beyond
        const pipelineData = data.filter((a: any) => a.status === 'shortlisted' || a.interview_stage);
        
        // Map to easier format
        const formatted = pipelineData.map((a: any) => ({
          id: a.id,
          name: a.candidates?.name || 'Anonymous',
          role: a.job_descriptions?.title || 'Unknown Role',
          match: Math.round(a.match_score),
          stage: a.interview_stage || 'shortlisted'
        }));
        setCandidates(formatted);
      }
    } catch (e) {
      console.error("Failed to fetch pipeline");
    }
    setLoading(false);
  };

  const moveCandidate = async (id: string, newStage: string) => {
    // Optimistic update
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage: newStage } : c));
    
    try {
      await fetch(`http://localhost:8000/api/analyses/${id}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage })
      });
    } catch (e) {
      console.error("Failed to move candidate");
      // Revert on failure (simplified)
      fetchPipeline();
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <div style={{ fontSize: '0.688rem', fontWeight: 700, color: 'var(--color-neutral)', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
            RECRUITMENT &gt; INTERVIEW PIPELINE
          </div>
          <h1 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-headline)', margin: 0 }}>Interview Pipeline</h1>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-neutral)' }}>Loading pipeline...</div>
      ) : (
        <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', minHeight: '600px' }}>
          {STAGES.map(stage => {
            const stageCandidates = candidates.filter(c => c.stage === stage);
            
            return (
              <div key={stage} style={{ 
                minWidth: '300px', flex: 1, background: 'var(--color-neutral-lighter)', 
                borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column' 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0 }}>
                    {STAGE_LABELS[stage]}
                  </h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, background: 'var(--color-white)', padding: '0.1rem 0.5rem', borderRadius: '1rem', color: 'var(--color-neutral)' }}>
                    {stageCandidates.length}
                  </span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                  {stageCandidates.map(c => (
                    <div key={c.id} style={{ 
                      background: 'var(--color-white)', borderRadius: '8px', padding: '1rem', 
                      border: '1px solid var(--color-neutral-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                    }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.25rem', fontSize: '0.875rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-neutral)', marginBottom: '0.75rem' }}>{c.role}</div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px solid var(--color-neutral-lighter)', paddingTop: '0.75rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-secondary)' }}>{c.match}% Match</span>
                        
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <select 
                            value={c.stage} 
                            onChange={(e) => moveCandidate(c.id, e.target.value)}
                            style={{ 
                              fontSize: '0.688rem', padding: '0.25rem', borderRadius: '4px', 
                              border: '1px solid var(--color-neutral-light)', background: 'var(--color-white)', cursor: 'pointer' 
                            }}
                          >
                            {STAGES.map(s => (
                              <option key={s} value={s}>Move to {STAGE_LABELS[s]}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {stageCandidates.length === 0 && (
                    <div style={{ border: '2px dashed var(--color-neutral-light)', borderRadius: '8px', padding: '1.5rem', textAlign: 'center', color: 'var(--color-neutral)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                      No candidates in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
