#!/usr/bin/env python
# coding: utf-8

# Warning control
import warnings
warnings.filterwarnings('ignore')

# - Import libraries, APIs and LLM

from crewai import Agent, Task, Crew

import os
from utils import get_openai_api_key, get_serper_api_key

openai_api_key = get_openai_api_key()
os.environ["OPENAI_MODEL_NAME"] = 'gpt-4o-mini'
os.environ["SERPER_API_KEY"] = get_serper_api_key()

# ## crewAI Tools

# Using Serper MCP Server for Google Search and web scraping
import subprocess
import json
import os
from crewai.tools import BaseTool

# low-level helpers that actually talk to the MCP server
def _serper_search(query: str) -> str:
    key = os.getenv("SERPER_API_KEY")
    if not key:
        return "SERPER_API_KEY env-var missing"

    cmd = ["/Users/pedrorodas/.nvm/versions/node/v22.15.0/bin/npx", "serper-search-scrape-mcp-server"]
    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
        env={**os.environ, "SERPER_API_KEY": key},
    )
    request = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": "google_search", "arguments": {"q": query, "gl": "us", "hl": "en"}},
    }
    proc.stdin.write(json.dumps(request) + "\n"); proc.stdin.flush()
    response = json.loads(proc.stdout.readline() or "{}")
    proc.terminate()
    return (
        response.get("result", {}).get("content")
        or f"error: {response.get('error','no response')}"
    )

def _serper_scrape(url: str) -> str:
    key = os.getenv("SERPER_API_KEY")
    if not key:
        return "SERPER_API_KEY env-var missing"

    cmd = ["/Users/pedrorodas/.nvm/versions/node/v22.15.0/bin/npx", "serper-search-scrape-mcp-server"]
    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
        env={**os.environ, "SERPER_API_KEY": key},
    )
    request = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": "scrape", "arguments": {"url": url}},
    }
    proc.stdin.write(json.dumps(request) + "\n"); proc.stdin.flush()
    response = json.loads(proc.stdout.readline() or "{}")
    proc.terminate()
    return (
        response.get("result", {}).get("content")
        or f"error: {response.get('error','no response')}"
    )

# Create proper crewai tools
class SerperSearchTool(BaseTool):
    name: str = "google_search"
    description: str = "Google search via Serper MCP server"
    
    def _run(self, query: str) -> str:
        return _serper_search(query)

class SerperScrapeTool(BaseTool):
    name: str = "scrape"
    description: str = "Scrape a webpage with Serper MCP server"
    
    def _run(self, url: str) -> str:
        return _serper_scrape(url)

search_tool = SerperSearchTool()
scrape_tool = SerperScrapeTool()


# ## Creating Agents


data_analyst_agent = Agent(
    role="Data Analyst", 
    goal="Monitor and analyze current market data in real-time "
         "to identify trends and predict market movements for 2025.",
    backstory="Specializing in financial markets, this agent "
              "uses statistical modeling and machine learning "
              "to provide crucial insights. With a knack for current data analysis, "
              "the Data Analyst Agent focuses on real-time market conditions and "
              "recent trends to inform trading decisions. Always uses current year data.",
    verbose=True,
    allow_delegation=True,
    tools = [scrape_tool, search_tool]
)




trading_strategy_agent = Agent(
    role="Trading Strategy Developer",
    goal="Develop and test various trading strategies based "
         "on insights from the Data Analyst Agent.",
    backstory="Equipped with a deep understanding of financial "
              "markets and quantitative analysis, this agent "
              "devises and refines trading strategies. It evaluates "
              "the performance of different approaches to determine "
              "the most profitable and risk-averse options.",
    verbose=True,
    allow_delegation=True,
    tools = [scrape_tool, search_tool]
)




execution_agent = Agent(
    role="Trade Advisor",
    goal="Suggest optimal trade execution strategies "
         "based on approved trading strategies.",
    backstory="This agent specializes in analyzing the timing, price, "
              "and logistical details of potential trades. By evaluating "
              "these factors, it provides well-founded suggestions for "
              "when and how trades should be executed to maximize "
              "efficiency and adherence to strategy.",
    verbose=True,
    allow_delegation=True,
    tools = [scrape_tool, search_tool]
)




risk_management_agent = Agent(
    role="Risk Advisor",
    goal="Evaluate and provide insights on the risks "
         "associated with potential trading activities.",
    backstory="Armed with a deep understanding of risk assessment models "
              "and market dynamics, this agent scrutinizes the potential "
              "risks of proposed trades. It offers a detailed analysis of "
              "risk exposure and suggests safeguards to ensure that "
              "trading activities align with the firm’s risk tolerance.",
    verbose=True,
    allow_delegation=True,
    tools = [scrape_tool, search_tool]
)


# ## Creating Tasks



# Task for Data Analyst Agent: Analyze Market Data
key_metrics_task = Task(
    description=(
        "Fetch the latest key metrics for {stock_selection}. "
        "Focus on the current price, 52-week high/low, and trading volume."
    ),
    expected_output=(
        "A list of key metrics for {stock_selection}, including: "
        "- **Current Price**: The most recent trading price. "
        "- **52-Week High**: The highest price in the last 52 weeks. "
        "- **52-Week Low**: The lowest price in the last 52 weeks. "
        "- **Trading Volume**: The number of shares traded on the last trading day."
    ),
    agent=data_analyst_agent,
)

data_analysis_task = Task(
    description=(
        "Continuously monitor and analyze current market data for "
        "the selected stock ({stock_selection}) as of {current_date}. "
        "Focus on recent data, current market conditions, and latest trends. "
        "Use statistical modeling and machine learning to "
        "identify trends and predict market movements. "
        "IMPORTANT: Focus on current year 2025 data and recent market conditions. "
        "CRITICAL: If news_impact_consideration is enabled, provide SPECIFIC analysis including: "
        "- News sentiment scores with specific impact predictions "
        "- Earnings announcement dates with expected price movements "
        "- Market reaction predictions with dollar amount impacts "
        "- Specific news events that could affect {stock_selection} with timing and impact estimates."
    ),
    expected_output=(
        "Detailed market analysis for {stock_selection} with SPECIFIC insights including: "
        "- **Current Price**: $XXX.XX (the most recent trading price) "
        "- **Trading Volume**: XXX,XXX shares or XXX.XXM shares (the number of shares traded on the last trading day) "
        "- Current price levels and trend analysis "
        "- Volume analysis and market sentiment (*Focus also on the market sentiment starting with the phrase: predicting move...*) "
        "- If news_impact_consideration is enabled: specific news sentiment scores, "
        "earnings impact predictions, and dollar amount movement estimates. "
        "CRITICAL FORMAT: Always include the exact current price and trading volume in this EXACT format: "
        "'Current Price: $XXX.XX' and 'Trading Volume: XXX,XXX shares' or 'Trading Volume: XXX.XXM shares'"
    ),
    agent=data_analyst_agent,
)



# Task for Trading Strategy Agent: Develop Trading Strategies
strategy_development_task = Task(
    description=(
        "Develop and refine trading strategies based on "
        "the insights from the Data Analyst and "
        "user-defined risk tolerance ({risk_tolerance}). "
        "Consider trading preferences ({trading_strategy_preference}). "
        "Focus on current market conditions as of {current_date} and "
        "recent market trends for 2025. "
        "CRITICAL: Use the initial capital of ${initial_capital} to provide SPECIFIC dollar amounts "
        "and percentage allocations for each strategy. For example: 'Allocate $X (Y% of capital) for Strategy A'. "
        "Provide exact dollar amounts and percentages for each recommended strategy. "
        "If news_impact_consideration is enabled, incorporate news-based "
        "trading strategies and sentiment-driven approaches with specific capital allocations."
    ),
    expected_output=(
        "A detailed set of trading strategies for {stock_selection} with SPECIFIC dollar amounts "
        "and percentage allocations from the ${initial_capital} capital base. "
        "Each strategy must include: exact dollar allocation, percentage of total capital, "
        "and specific implementation details. Include news-based strategies with capital allocations "
        "if news_impact_consideration is enabled."
    ),
    agent=trading_strategy_agent,
)



# Task for Trade Advisor Agent: Plan Trade Execution
execution_planning_task = Task(
    description=(
        "Analyze approved trading strategies to determine the "
        "best execution methods for {stock_selection}, "
        "considering current market conditions and optimal pricing as of {current_date}. "
        "Focus on real-time market data and recent trading patterns in 2025. "
        "CRITICAL: Use the initial capital of ${initial_capital} to provide SPECIFIC execution details: "
        "- Exact dollar amounts for each trade execution "
        "- Specific position sizes (e.g., 'Buy 100 shares at $X each, total $Y') "
        "- Risk per trade calculations (e.g., 'Maximum risk: $Z per trade') "
        "- Entry and exit price targets with dollar amounts "
        "If news_impact_consideration is enabled, include timing considerations "
        "for news events and market reactions with specific dollar allocations."
    ),
    expected_output=(
        "Detailed execution plans with SPECIFIC dollar amounts for {stock_selection} including: "
        "- Exact trade sizes and dollar allocations from ${initial_capital} "
        "- Specific entry/exit prices with dollar calculations "
        "- Risk per trade in dollar amounts "
        "- Position sizing with exact share quantities and dollar values "
        "Include news-based timing with specific capital allocations if news_impact_consideration is enabled."
    ),
    agent=execution_agent,
)



# Task for Risk Advisor Agent: Assess Trading Risks
risk_assessment_task = Task(
    description=(
        "Evaluate the risks associated with the proposed trading "
        "strategies and execution plans for {stock_selection} as of {current_date}. "
        "Focus on current market risks, recent economic conditions, and "
        "contemporary factors affecting the stock in 2025. "
        "CRITICAL: Use the initial capital of ${initial_capital} to provide SPECIFIC risk calculations: "
        "- Maximum potential loss in dollar amounts (e.g., 'Worst case scenario: $X loss') "
        "- Portfolio-level risk exposure as percentage of ${initial_capital} "
        "- Risk per strategy in dollar amounts "
        "- Stop-loss levels with specific dollar amounts "
        "- Risk-reward ratios with dollar calculations "
        "If news_impact_consideration is enabled, evaluate news-related risks "
        "including earnings surprises, regulatory changes, and market sentiment shifts "
        "with specific dollar impact calculations."
    ),
    expected_output=(
        "A comprehensive risk analysis report with SPECIFIC dollar amounts for {stock_selection} including: "
        "- Maximum potential losses in dollar amounts from ${initial_capital} "
        "- Exposure in dollar amounts (*Starting with the phrase: risk exposure or portfolio exposure...*)"
        "- VaR (Value at Risk) in dollar amounts (*Starting with the phrase: VaR...*)"
        "- Worst case scenario in dollar amounts (*Starting with the phrase: worst case...*)"
        "- Risk rating (low, medium, high) (*Starting with the phrase: risk rating...*)"
        "- Risk per strategy with exact dollar calculations "
        "- Portfolio risk exposure as percentage of total capital "
        "- Stop-loss levels with specific dollar amounts "
        "- Risk-reward ratios with dollar calculations "
        "Include news-related risks with specific dollar impact if news_impact_consideration is enabled."
    ),
    agent=risk_management_agent,
)


# ## Creating the Crew
# - The `Process` class helps to delegate the workflow to the Agents (kind of like a Manager at work)
# - In the example below, it will run this hierarchically.
# - `manager_llm` lets you choose the "manager" LLM you want to use.


from crewai import Crew, Process
from langchain_openai import ChatOpenAI

# Define the crew with agents and tasks
financial_trading_crew = Crew(
    agents=[data_analyst_agent, 
            trading_strategy_agent, 
            execution_agent, 
            risk_management_agent],
    
    tasks=[key_metrics_task,
           data_analysis_task, 
           strategy_development_task, 
           execution_planning_task, 
           risk_assessment_task],
    
    manager_llm=ChatOpenAI(model="gpt-4o-mini", 
                           temperature=0.7),
    process=Process.hierarchical,
    verbose=True
)


# ## Running the Crew
# - Set the inputs for the execution of the crew.


# Example data for kicking off the process
from datetime import datetime

# Get current date to ensure agents use up-to-date information
current_date = datetime.now().strftime("%B %d, %Y")

financial_trading_inputs = {
    'stock_selection': 'AAPL',
    'initial_capital': '500000',
    'risk_tolerance': 'Medium',
    'trading_strategy_preference': 'Day Trading',
    'news_impact_consideration': True,
    'current_date': current_date
}



### this execution will take some time to run
# Only run when script is executed directly, not when imported
if __name__ == "__main__":
    result = financial_trading_crew.kickoff(inputs=financial_trading_inputs)


# Only display when script is executed directly
if __name__ == "__main__":
    from IPython.display import Markdown
    Markdown(result.raw)

