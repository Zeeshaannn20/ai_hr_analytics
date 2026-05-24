import os
from openai import AzureOpenAI
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import List, Optional

load_dotenv()

# =========================
# AZURE OPENAI CONFIG
# =========================
try:
    client = AzureOpenAI(
        api_key=os.getenv("AZURE_OPENAI_API_KEY"),
        api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview"),
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
    )
except Exception as e:
    print(f"Warning: Failed to initialize Azure OpenAI client: {e}")
    client = None

# =========================
# PYDANTIC OUTPUT SCHEMA
# =========================
class EliteEvaluation(BaseModel):
    overall_score: int = Field(description="Score from 0-100")
    hire_recommendation: str = Field(description="Strong Hire / Hire / Consider / Reject")
    skill_match_score: int
    semantic_match_score: int
    experience_score: int
    achievement_score: int
    career_score: int
    education_score: int
    risk_score: int
    
    matched_skills: List[str]
    missing_skills: List[str]
    transferable_skills: List[str]
    risk_flags: List[str]
    
    top_strengths: List[str]
    top_gaps: List[str]
    
    recruiter_summary: str = Field(description="Concise professional language explaining the ranking")

# =========================
# ELITE AI PIPELINE
# =========================
def generate_elite_evaluation(resume_text: str, jd_text: str) -> dict:
    if not client:
        raise Exception("Azure OpenAI client is not properly configured.")

    prompt = f"""
You are an elite AI Applicant Tracking and Candidate Ranking Engine.
Your job is to evaluate a candidate resume against a job description using multi-layer hiring intelligence, not simple keyword matching.

INPUTS:
Job Description:
{jd_text}

Candidate Resume:
{resume_text}

MISSION:
Score the candidate from 0–100 and produce a recruiter-grade evaluation according to the exact JSON schema provided.

EVALUATION FRAMEWORK:
STEP 1: PARSE AND NORMALIZE
Extract and normalize names, titles, skills (e.g. MS Excel = Excel), tools, certs, education, experience, achievements, metrics, leadership signals.

STEP 2: PARSE JOB DESCRIPTION
Extract Must-have (wt=10), Preferred (wt=6), Nice-to-have (wt=3) skills, plus seniority, education, and domain requirements.

STEP 3: EXACT MATCH SCORE (20%)
Score based on: (number of matched must-have skills / total must-have skills)

STEP 4: SEMANTIC MATCH SCORE (25%)
Identify equivalent and related skills using semantic understanding (e.g., PostgreSQL -> SQL).

STEP 5: EXPERIENCE RELEVANCE SCORE (20%)
Evaluate relevant titles, industry match, scope of ownership, complexity, years of experience.

STEP 6: ACHIEVEMENT SCORE (15%)
Identify measurable impact (%, $, Revenue, etc.). Higher score for quantified outcomes.

STEP 7: CAREER TRAJECTORY SCORE (10%)
Evaluate promotions, increasing responsibility, leadership.

STEP 8: EDUCATION + CERTIFICATION SCORE (5%)
Evaluate degree relevance, certifications.

STEP 9: RISK FLAGS (5%)
Detect timeline gaps, overlapping employment, skill inflation, generic AI-generated content. Only flag with confidence score. Do not auto reject.

STEP 10: FINAL SCORING
Final Score = (Exact * 0.20) + (Semantic * 0.25) + (Experience * 0.20) + (Achievements * 0.15) + (Trajectory * 0.10) + (Education * 0.05) + (Risk Adjustment * 0.05)

RULES:
- Never rank based only on keyword frequency.
- Prioritize evidence over claims.
- Prefer quantified achievements over vague descriptions.
- Detect transferable skills.
- Be fair to nontraditional candidates.
- Ignore name, gender, photo, age, ethnicity, religion.
- Explain every major score.
- Think like a top recruiter + labor economist + hiring manager.
"""

    response = client.beta.chat.completions.parse(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": "You are a helpful HR assistant designed to output strict JSON according to a schema."},
            {"role": "user", "content": prompt}
        ],
        response_format=EliteEvaluation,
        temperature=0.2,
    )
    
    return response.choices[0].message.parsed.model_dump()
