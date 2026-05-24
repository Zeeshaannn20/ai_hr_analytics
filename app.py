# ===== MUST BE FIRST (before anything else) =====
import sys
import os

PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.append(PROJECT_ROOT)
# ===============================================

from fastapi import FastAPI, HTTPException, UploadFile, Form, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import io
from dotenv import load_dotenv
from supabase import create_client, Client

from llm_pipeline import generate_elite_evaluation
from utils.pdf_utils import extract_pdf_text

# Load environment variables
load_dotenv()

# ========================
# SUPABASE CLIENT
# ========================
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(title="HR AI Resume Feedback API")

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeTextRequest(BaseModel):
    resume_text: str
    jd_text: str
    candidate_name: Optional[str] = None
    jd_title: Optional[str] = None

class JobCreateRequest(BaseModel):
    title: str
    description: str

class StatusUpdateRequest(BaseModel):
    status: str
    rejection_reason: Optional[str] = None

class StageUpdateRequest(BaseModel):
    stage: str

# ========================
# ANALYZE ENDPOINTS
# ========================

@app.post("/api/analyze/text")
async def analyze_text(request: AnalyzeTextRequest):
    if not request.resume_text or not request.jd_text:
        raise HTTPException(status_code=400, detail="Please provide both Resume and Job Description.")
    
    try:
        # Elite AI Pipeline
        elite_result = generate_elite_evaluation(request.resume_text, request.jd_text)
        
        # Save to Supabase
        analysis_id = None
        try:
            # Save JD
            jd_data = supabase.table("job_descriptions").insert({
                "title": request.jd_title or "Untitled Position",
                "description": request.jd_text
            }).execute()
            jd_id = jd_data.data[0]["id"]
            
            # Save Candidate
            candidate_data = supabase.table("candidates").insert({
                "name": request.candidate_name or "Anonymous Candidate",
                "resume_text": request.resume_text
            }).execute()
            candidate_id = candidate_data.data[0]["id"]
            
            # Save Analysis
            analysis_data = supabase.table("analyses").insert({
                "candidate_id": candidate_id,
                "jd_id": jd_id,
                "match_score": elite_result["overall_score"],
                "decision": elite_result["hire_recommendation"],
                "reason": "Evaluated via Elite AI Engine",
                "ai_feedback": elite_result["recruiter_summary"],
                "elite_evaluation": elite_result
            }).execute()
            analysis_id = analysis_data.data[0]["id"]
        except Exception as db_error:
            print(f"Warning: Failed to save to database: {db_error}")
        
        return {
            "id": analysis_id,
            "match_score": elite_result["overall_score"],
            "decision": elite_result["hire_recommendation"],
            "reason": "Evaluated via Elite AI Engine",
            "ai_feedback": elite_result["recruiter_summary"],
            "elite_evaluation": elite_result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze/file")
async def analyze_file(
    jd_text: str = Form(...),
    resume_file: UploadFile = File(...),
    candidate_name: Optional[str] = Form(None),
    jd_title: Optional[str] = Form(None)
):
    if not jd_text:
        raise HTTPException(status_code=400, detail="Please provide Job Description.")
    
    try:
        # Extract text from uploaded PDF
        file_content = await resume_file.read()
        file_obj = io.BytesIO(file_content)
        resume_text = extract_pdf_text(file_obj)
        
        if not resume_text:
            raise HTTPException(status_code=400, detail="Could not extract text from the provided PDF.")

        # Elite AI Pipeline
        elite_result = generate_elite_evaluation(resume_text, jd_text)
        
        # Save to Supabase
        analysis_id = None
        try:
            jd_data = supabase.table("job_descriptions").insert({
                "title": jd_title or "Uploaded JD",
                "description": jd_text
            }).execute()
            jd_id = jd_data.data[0]["id"]
            
            candidate_data = supabase.table("candidates").insert({
                "name": candidate_name or resume_file.filename or "Uploaded Resume",
                "resume_text": resume_text
            }).execute()
            candidate_id = candidate_data.data[0]["id"]
            
            analysis_data = supabase.table("analyses").insert({
                "candidate_id": candidate_id,
                "jd_id": jd_id,
                "match_score": elite_result["overall_score"],
                "decision": elite_result["hire_recommendation"],
                "reason": "Evaluated via Elite AI Engine",
                "ai_feedback": elite_result["recruiter_summary"],
                "elite_evaluation": elite_result
            }).execute()
            analysis_id = analysis_data.data[0]["id"]
        except Exception as db_error:
            print(f"Warning: Failed to save to database: {db_error}")
        
        return {
            "id": analysis_id,
            "match_score": elite_result["overall_score"],
            "decision": elite_result["hire_recommendation"],
            "reason": "Evaluated via Elite AI Engine",
            "ai_feedback": elite_result["recruiter_summary"],
            "elite_evaluation": elite_result,
            "extracted_text": resume_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ========================
# DATA RETRIEVAL ENDPOINTS
# ========================

@app.get("/api/analyses")
async def get_analyses(jd_id: Optional[str] = None):
    """Get all analyses with candidate and JD info, optionally filtered by jd_id."""
    try:
        query = supabase.table("analyses").select(
            "*, candidates(*), job_descriptions(*)"
        )
        if jd_id:
            query = query.eq("jd_id", jd_id)
            
        result = query.order("created_at", desc=True).execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/analyses/{analysis_id}")
async def get_analysis(analysis_id: str):
    """Get a single analysis by ID."""
    try:
        result = supabase.table("analyses").select(
            "*, candidates(*), job_descriptions(*)"
        ).eq("id", analysis_id).single().execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/candidates")
async def get_candidates():
    """Get all candidates."""
    try:
        result = supabase.table("candidates").select("*").order("created_at", desc=True).execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ========================
# JOBS ENDPOINTS
# ========================
import re
import uuid

@app.post("/api/jobs")
async def create_job(request: JobCreateRequest):
    try:
        # Generate a URL-friendly slug
        base_slug = re.sub(r'[^a-z0-9]+', '-', request.title.lower()).strip('-')
        unique_slug = f"{base_slug}-{str(uuid.uuid4())[:8]}"
        
        result = supabase.table("job_descriptions").insert({
            "title": request.title,
            "description": request.description,
            "slug": unique_slug,
            "status": "active"
        }).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/jobs")
async def get_jobs():
    try:
        result = supabase.table("job_descriptions").select("*").order("created_at", desc=True).execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/jobs/{slug}")
async def get_job_by_slug(slug: str):
    try:
        result = supabase.table("job_descriptions").select("*").eq("slug", slug).single().execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=404, detail="Job not found")

# ========================
# ACTION ENDPOINTS
# ========================

@app.patch("/api/analyses/{analysis_id}/status")
async def update_analysis_status(analysis_id: str, request: StatusUpdateRequest):
    try:
        update_data = {"status": request.status}
        if request.rejection_reason:
            update_data["rejection_reason"] = request.rejection_reason
            
        result = supabase.table("analyses").update(update_data).eq("id", analysis_id).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.patch("/api/analyses/{analysis_id}/stage")
async def update_analysis_stage(analysis_id: str, request: StageUpdateRequest):
    try:
        result = supabase.table("analyses").update({
            "interview_stage": request.stage
        }).eq("id", analysis_id).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ========================
# CANDIDATE PROFILE ENDPOINTS
# ========================

class CandidateProfileRequest(BaseModel):
    auth_id: str
    name: str
    email: str
    resume_text: str

@app.get("/api/candidate/profile/{auth_id}")
async def get_candidate_profile(auth_id: str):
    try:
        result = supabase.table("candidates").select("*").eq("auth_id", auth_id).single().execute()
        return result.data
    except Exception as e:
        # Expected if candidate hasn't created a profile yet
        raise HTTPException(status_code=404, detail="Profile not found")

@app.post("/api/candidate/profile")
async def save_candidate_profile(request: CandidateProfileRequest):
    try:
        # Check if exists
        existing = supabase.table("candidates").select("id").eq("auth_id", request.auth_id).execute()
        
        if existing.data:
            # Update
            result = supabase.table("candidates").update({
                "name": request.name,
                "email": request.email,
                "resume_text": request.resume_text
            }).eq("auth_id", request.auth_id).execute()
        else:
            # Insert
            result = supabase.table("candidates").insert({
                "auth_id": request.auth_id,
                "name": request.name,
                "email": request.email,
                "resume_text": request.resume_text
            }).execute()
            
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class AnalyzeSavedProfileRequest(BaseModel):
    candidate_id: str
    jd_id: str

@app.post("/api/analyze/saved-profile")
async def analyze_saved_profile(request: AnalyzeSavedProfileRequest):
    try:
        # 1. Fetch Candidate
        candidate = supabase.table("candidates").select("*").eq("id", request.candidate_id).single().execute()
        resume_text = candidate.data["resume_text"]
        
        # 2. Fetch JD
        jd = supabase.table("job_descriptions").select("*").eq("id", request.jd_id).single().execute()
        jd_text = jd.data["description"]
        
        # 3. Analyze
        elite_result = generate_elite_evaluation(resume_text, jd_text)
        
        # 4. Save Analysis
        analysis_data = supabase.table("analyses").insert({
            "candidate_id": request.candidate_id,
            "jd_id": request.jd_id,
            "match_score": elite_result["overall_score"],
            "decision": elite_result["hire_recommendation"],
            "reason": "Evaluated via Elite AI Engine",
            "ai_feedback": elite_result["recruiter_summary"],
            "elite_evaluation": elite_result,
            "status": "pending"
        }).execute()
        
        return analysis_data.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
