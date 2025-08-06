#!/usr/bin/env python3
"""
Test script to analyze full crew output and extract individual agent outputs
"""

import os
import sys
import json
from datetime import datetime

# Add the current directory to the path so we can import our modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def analyze_crew_output():
    """Analyze the full crew output to understand its structure"""
    
    print("🔧 Analyzing Full Crew Output Structure")
    print("=" * 50)
    
    try:
        from L6_collaboration_financial_analysis import financial_trading_crew
        
        test_inputs = {
            "stock_selection": "AAPL",
            "initial_capital": "100000",
            "risk_tolerance": "Medium",
            "trading_strategy_preference": "Day Trading",
            "news_impact_consideration": True,
            "current_date": datetime.now().strftime("%Y-%m-%d")
        }
        
        print("Running full crew analysis...")
        result = financial_trading_crew.kickoff(inputs=test_inputs)
        
        print("✅ Full crew analysis completed")
        print(f"Raw output length: {len(result.raw)} characters")
        
        # Analyze the result object structure
        print("\n📋 Result Object Analysis:")
        print(f"Type: {type(result)}")
        print(f"Attributes: {dir(result)}")
        
        # Check for tasks_output
        if hasattr(result, 'tasks_output') and result.tasks_output:
            print(f"\n✅ Found {len(result.tasks_output)} task outputs")
            
            task_names = ['key_metrics', 'data_analysis', 'strategy_development', 'execution_planning', 'risk_assessment']
            
            for i, task_output in enumerate(result.tasks_output):
                task_name = task_names[i] if i < len(task_names) else f"task_{i+1}"
                print(f"\n📊 Task {i+1} ({task_name}):")
                print(f"Type: {type(task_output)}")
                print(f"Attributes: {dir(task_output)}")
                print(f"Length: {len(str(task_output))} characters")
                
                # Try to get the raw output
                if hasattr(task_output, 'raw'):
                    output_text = task_output.raw
                    print(f"Raw output available: {len(output_text)} characters")
                elif hasattr(task_output, 'output'):
                    output_text = task_output.output
                    print(f"Output available: {len(output_text)} characters")
                else:
                    output_text = str(task_output)
                    print(f"String representation: {len(output_text)} characters")
                
                print("First 500 characters:")
                print(output_text[:500])
                print("...")
                
                # Check for specific patterns in Data Analyst output
                if task_name in ['key_metrics', 'data_analysis']:
                    print(f"\n🔍 Checking Data Analyst patterns in {task_name}:")
                    if "Current Price:" in output_text:
                        print("✅ Found 'Current Price:'")
                    if "Trading Volume:" in output_text:
                        print("✅ Found 'Trading Volume:'")
                    if "$" in output_text:
                        print("✅ Found price with $ symbol")
                    if "shares" in output_text:
                        print("✅ Found volume with 'shares'")
                        
        else:
            print("❌ No tasks_output found")
            
        # Analyze the raw output structure
        print(f"\n📄 Raw Output Analysis:")
        print(f"Raw output type: {type(result.raw)}")
        print("First 1000 characters of raw output:")
        print(result.raw[:1000])
        print("...")
        
        # Try to find agent-specific sections in the raw output
        print(f"\n🔍 Looking for agent-specific sections in raw output:")
        raw_text = result.raw
        
        # Look for common section headers
        sections = [
            "Data Analyst", "Trading Strategy", "Execution", "Risk Management",
            "Key Metrics", "Market Analysis", "Strategy Development", "Risk Assessment"
        ]
        
        for section in sections:
            if section in raw_text:
                print(f"✅ Found section: {section}")
                # Find the position
                pos = raw_text.find(section)
                print(f"   Position: {pos}")
                # Show some context
                start = max(0, pos - 50)
                end = min(len(raw_text), pos + 200)
                print(f"   Context: ...{raw_text[start:end]}...")
        
    except Exception as e:
        print(f"❌ Crew analysis failed: {e}")
        import traceback
        traceback.print_exc()

def extract_agent_outputs():
    """Extract individual agent outputs from the full crew result"""
    
    print("\n🔧 Extracting Individual Agent Outputs")
    print("=" * 50)
    
    try:
        from L6_collaboration_financial_analysis import financial_trading_crew
        
        test_inputs = {
            "stock_selection": "AAPL",
            "initial_capital": "100000",
            "risk_tolerance": "Medium",
            "trading_strategy_preference": "Day Trading",
            "news_impact_consideration": True,
            "current_date": datetime.now().strftime("%Y-%m-%d")
        }
        
        print("Running crew analysis...")
        result = financial_trading_crew.kickoff(inputs=test_inputs)
        
        # Extract structured outputs
        structured_output = {
            "full_analysis": result.raw,
            "agent_outputs": {}
        }
        
        if hasattr(result, 'tasks_output') and result.tasks_output:
            task_names = ['key_metrics', 'data_analysis', 'strategy_development', 'execution_planning', 'risk_assessment']
            
            for i, task_output in enumerate(result.tasks_output):
                if i < len(task_names):
                    task_name = task_names[i]
                    
                    # Extract the output text
                    if hasattr(task_output, 'raw'):
                        output_text = task_output.raw
                    elif hasattr(task_output, 'output'):
                        output_text = task_output.output
                    else:
                        output_text = str(task_output)
                    
                    structured_output["agent_outputs"][task_name] = {
                        "output": output_text,
                        "length": len(output_text)
                    }
                    
                    print(f"✅ Extracted {task_name}: {len(output_text)} characters")
        
        # Save the structured output to a file for inspection
        output_file = "crew_output_analysis.json"
        with open(output_file, 'w') as f:
            json.dump(structured_output, f, indent=2)
        
        print(f"\n✅ Structured output saved to {output_file}")
        print(f"Total agent outputs: {len(structured_output['agent_outputs'])}")
        
        # Show summary of each agent output
        for agent_name, agent_data in structured_output["agent_outputs"].items():
            print(f"\n📊 {agent_name.upper()}:")
            print(f"   Length: {agent_data['length']} characters")
            print(f"   Preview: {agent_data['output'][:200]}...")
        
    except Exception as e:
        print(f"❌ Extraction failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    print("🚀 Starting Full Crew Output Analysis")
    print("=" * 50)
    
    # Analyze the crew output structure
    # analyze_crew_output()
    
    # Extract individual agent outputs
    extract_agent_outputs()
    
    print("\n✅ Analysis completed!") 