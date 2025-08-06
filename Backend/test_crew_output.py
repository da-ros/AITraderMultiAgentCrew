#!/usr/bin/env python
# coding: utf-8

import os
import sys
import json
from datetime import datetime

# Add the current directory to Python path to import local modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from L6_collaboration_financial_analysis import financial_trading_crew
from utils import get_openai_api_key, get_serper_api_key

# Set up environment
openai_api_key = get_openai_api_key()
os.environ["OPENAI_MODEL_NAME"] = 'gpt-4o-mini'
os.environ["SERPER_API_KEY"] = get_serper_api_key()

def investigate_crew_output():
    """Test function to investigate what CrewAI kickoff returns"""
    
    # Prepare test inputs
    current_date = datetime.now().strftime("%B %d, %Y")
    test_inputs = {
        'stock_selection': 'AAPL',
        'initial_capital': '100000',
        'risk_tolerance': 'Medium',
        'trading_strategy_preference': 'Day Trading',
        'news_impact_consideration': True,
        'current_date': current_date
    }
    
    print("🔍 Investigating CrewAI output structure...")
    print(f"Inputs: {test_inputs}")
    print("-" * 50)
    
    try:
        # Run the crew
        result = financial_trading_crew.kickoff(inputs=test_inputs)
        
        print("✅ Crew execution completed successfully!")
        print(f"Result type: {type(result)}")
        print(f"Result dir: {dir(result)}")
        print("-" * 50)
        
        # Investigate all available attributes
        print("📋 Available attributes and methods:")
        for attr in dir(result):
            if not attr.startswith('_'):
                try:
                    value = getattr(result, attr)
                    if callable(value):
                        print(f"  {attr}: <method>")
                    else:
                        print(f"  {attr}: {type(value)} = {str(value)[:100]}{'...' if len(str(value)) > 100 else ''}")
                except Exception as e:
                    print(f"  {attr}: <error accessing: {e}>")
        
        print("-" * 50)
        
        # Check for specific properties we're interested in
        print("🔍 Checking for task outputs:")
        
        # Check if result has tasks_output attribute
        if hasattr(result, 'tasks_output'):
            print(f"✅ Found tasks_output: {type(result.tasks_output)}")
            if result.tasks_output:
                print(f"  Length: {len(result.tasks_output)}")
                for i, task_output in enumerate(result.tasks_output):
                    print(f"  Task {i}: {type(task_output)}")
                    if hasattr(task_output, 'raw'):
                        print(f"    Raw output length: {len(task_output.raw)}")
                    if hasattr(task_output, 'agent'):
                        print(f"    Agent: {task_output.agent}")
                    if hasattr(task_output, 'task'):
                        print(f"    Task: {task_output.task}")
        else:
            print("❌ No tasks_output attribute found")
        
        # Check for other potential output structures
        potential_attrs = ['task_outputs', 'agent_outputs', 'individual_results', 'task_results']
        for attr in potential_attrs:
            if hasattr(result, attr):
                print(f"✅ Found {attr}: {getattr(result, attr)}")
        
        print("-" * 50)
        print("📄 Final result content preview:")
        print(f"Raw length: {len(result.raw)}")
        print(f"First 1000 chars: {result.raw[:1000]}...")
        
        # Try to save detailed investigation
        investigation = {
            "result_type": str(type(result)),
            "attributes": {attr: str(type(getattr(result, attr))) for attr in dir(result) if not attr.startswith('_')},
            "raw_length": len(result.raw),
            "raw_preview": result.raw[:2000],
            "has_tasks_output": hasattr(result, 'tasks_output'),
            "tasks_output_length": len(result.tasks_output) if hasattr(result, 'tasks_output') else 0
        }
        
        with open('crew_output_investigation.json', 'w') as f:
            json.dump(investigation, f, indent=2, default=str)
        
        print("💾 Detailed investigation saved to crew_output_investigation.json")
        
    except Exception as e:
        print(f"❌ Error during investigation: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    investigate_crew_output() 