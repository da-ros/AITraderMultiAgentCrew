from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import uvicorn
import os
import sys
import json
from datetime import datetime

# Add the current directory to Python path to import local modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from L6_collaboration_financial_analysis import financial_trading_crew
from utils import get_openai_api_key, get_serper_api_key

app = FastAPI(title="AI Trading Crew API", version="1.0.0")

# Configure CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],  # Frontend dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class TradingRequest(BaseModel):
    stock_selection: str
    initial_capital: str
    risk_tolerance: str
    trading_strategy_preference: str
    news_impact_consideration: bool

class TradingResponse(BaseModel):
    status: str
    result: Optional[str] = None
    error: Optional[str] = None
    timestamp: str

class HealthResponse(BaseModel):
    status: str
    timestamp: str
    openai_key_configured: bool
    serper_key_configured: bool

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint to verify API and key configuration"""
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now().isoformat(),
        openai_key_configured=bool(get_openai_api_key()),
        serper_key_configured=bool(get_serper_api_key())
    )

@app.post("/api/trading/analyze", response_model=TradingResponse)
async def run_trading_analysis(request: TradingRequest):
    """Run the complete trading analysis using the AI crew"""
    try:
        # Prepare inputs for the crew
        current_date = datetime.now().strftime("%B %d, %Y")
        
        crew_inputs = {
            'stock_selection': request.stock_selection,
            'initial_capital': request.initial_capital,
            'risk_tolerance': request.risk_tolerance,
            'trading_strategy_preference': request.trading_strategy_preference,
            'news_impact_consideration': request.news_impact_consideration,
            'current_date': current_date
        }
        
        print(f"Starting crew analysis with inputs: {crew_inputs}")
        print(f"Capital specified: ${request.initial_capital}")
        
        # Run the crew analysis
        result = financial_trading_crew.kickoff(inputs=crew_inputs)
        
        print(f"Crew analysis completed, result length: {len(result.raw)} characters")
        
        # Structure the response with both full result and individual task outputs
        structured_result = {
            "full_analysis": result.raw,
            "agent_outputs": {}
        }
        
        # Try to extract individual task outputs if available
        if hasattr(result, 'tasks_output') and result.tasks_output:
            print(f"Found {len(result.tasks_output)} task outputs")
            
            task_names = ['key_metrics', 'data_analysis', 'strategy_development', 'execution_planning', 'risk_assessment']
            
            for i, task_output in enumerate(result.tasks_output):
                if i < len(task_names):
                    task_name = task_names[i]
                    # Extract the raw output from each task
                    task_raw_output = ""
                    if hasattr(task_output, 'raw'):
                        task_raw_output = task_output.raw
                    elif hasattr(task_output, 'output'):
                        task_raw_output = task_output.output
                    else:
                        task_raw_output = str(task_output)
                    
                    structured_result["agent_outputs"][task_name] = {
                        "output": task_raw_output,
                        "agent": task_output.agent if hasattr(task_output, 'agent') else None,
                        "task_description": task_output.description if hasattr(task_output, 'description') else None
                    }
                    print(f"Captured {task_name} output: {len(task_raw_output)} characters")
                    print(f"  Sample: {task_raw_output[:100]}...")
        
        # Try to get JSON output if available, but don't fail if not
        # try:
        #     json_output = result.json
        #     if json_output:
        #         structured_result["json_output"] = json_output
        # except Exception as e:
        #     print(f"JSON output not available: {e}")
        #     # Continue without JSON output
        
        return TradingResponse(
            status="success",
            result=json.dumps(structured_result),
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        print(f"Analysis failed with error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/trading/status/{job_id}")
async def get_analysis_status(job_id: str):
    """Get the status of a running analysis job"""
    # TODO: Implement job tracking system
    return {"status": "completed", "job_id": job_id}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000) 