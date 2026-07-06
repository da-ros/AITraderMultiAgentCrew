[![MseeP.ai Security Assessment Badge](https://mseep.net/pr/da-ros-ai-trader-agent-crew-badge.png)](https://mseep.ai/app/da-ros-ai-trader-agent-crew)

# AI Trader Multi-Agent Crew

A sophisticated financial trading analysis platform that orchestrates specialized AI agents for intelligent trading decisions. This application combines real-time market data analysis, risk assessment, strategy development, and execution planning through a multi-agent AI system and a MCP Server.

## 🚀 Overview

The AI Trader Multi-Agent Crew is a full-stack application that leverages CrewAI to coordinate multiple specialized AI agents for comprehensive trading analysis. Each agent has a specific role in the trading decision-making process, from data analysis to risk management and execution planning.

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AI Trader Multi-Agent Crew                        │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│  React Frontend     │◄──►│  FastAPI Backend    │◄──►│  External Services  │
│                     │    │                     │    │                     │
│ • TypeScript        │    │ • CrewAI            │    │ • Serper.dev MCP    │
│ • shadcn/ui         │    │ • OpenAI GPT-4o     │    │   Server            │
│ • Tailwind CSS      │    │ • Pydantic          │    │ • Real-time Market  │
│ • Glassmorphism     │    │ • Uvicorn           │    │   Data              │
│ • PWA Features      │    │ • Multi-Agent       │    │ • News & Sentiment  │
│ • Mobile-First      │    │   Orchestration     │    │ • Financial APIs    │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AI Agent Ecosystem                                │
├─────────────────────┬─────────────────────┬─────────────────────┬───────────┤
│   Data Analyst      │  Strategy Developer │   Risk Assessor     │Execution  │
│   Agent             │  Agent              │   Agent             │ Planner   │
│                     │                     │                     │ Agent     │
│ • Market Data       │ • Trading Strategies│ • VaR Calculations  │ • Trade   │
│ • Price Analysis    │ • Capital Allocation│ • Risk Exposure     │   Plans   │
│ • Volume Analysis   │ • Entry/Exit Points │ • Stop-Loss Levels  │ • Order   │
│ • Sentiment         │ • Position Sizing   │ • Risk-Reward Ratios│   Types   │
│ • Predictions       │ • News Integration  │ • Portfolio Risk    │ • Timing  │
└─────────────────────┴─────────────────────┴─────────────────────┴───────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Data Flow & Integration                              │
├─────────────────────┬─────────────────────┬─────────────────────┬───────────┤
│  User Input         │  Agent Coordination │  Market Data        │ Results   │
│                     │                     │                     │           │
│ • Stock Selection   │ • CrewAIOrchestrator│ • Serper.dev API    │ • Parsed  │
│ • Capital Amount    │ • Agent Sequencing  │ • Real-time Prices  │   Data    │
│ • Risk Tolerance    │ • Result Synthesis  │ • Volume Data       │ • Charts  │
│ • Strategy Pref     │ • Error Handling    │ • News Sentiment    │ • Metrics │
│ • News Impact       │ • State Management  │ • Market Analysis   │ • Reports │
└─────────────────────┴─────────────────────┴─────────────────────┴───────────┘
```

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom glassmorphism design
- **UI Components**: Custom component library with shadcn/ui
- **State Management**: React hooks (useState, useEffect)
- **Navigation**: Custom bottom navigation with tab-based routing

### Backend (Python + FastAPI)
- **Framework**: FastAPI for RESTful API
- **AI Orchestration**: CrewAI for multi-agent coordination
- **Data Sources**: Serper.dev MCP Server for real-time market data, OpenAI for AI analysis
- **Environment**: Python virtual environment with dependency management

### AI Agents (CrewAI)
- **Data Analyst**: Extracts and analyzes market data, current prices, volume
- **Strategy Developer**: Creates trading strategies based on market conditions
- **Risk Assessor**: Evaluates portfolio risk, calculates VaR, exposure limits
- **Execution Planner**: Develops detailed trade execution plans
- **Coordinator**: Orchestrates all agents and synthesizes final recommendations

### External Services
- **Serper.dev MCP Server**: Real-time market data, news sentiment, Google Search, web scraping.
- **OpenAI GPT-4o**: Advanced AI analysis and reasoning

## 🛠️ Technologies Used

### Frontend
- **React 18**: Modern React with hooks and functional components
- **TypeScript**: Type-safe JavaScript development
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Fast build tool and development server
- **shadcn/ui**: High-quality React components
- **Lucide React**: Beautiful icons
- **React Router**: Client-side routing

### Backend
- **Python 3.11+**: Modern Python with async support
- **FastAPI**: High-performance web framework
- **CrewAI**: Multi-agent AI orchestration framework
- **OpenAI API**: GPT-4o for AI analysis
- **Serper.dev MCP Server**: Real-time market data, Google Search, web scraping
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI server for production

### Development Tools
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **TypeScript**: Static type checking
- **Git**: Version control

## 📁 Project Structure

```
ai-trader-agent-crew/
├── Backend/                    # Python backend
│   ├── app.py                 # FastAPI main application
│   ├── L6_collaboration_financial_analysis.py  # CrewAI agents
│   ├── requirements.txt       # Python dependencies
│   ├── utils.py              # Utility functions
│   └── venv/                 # Python virtual environment
├── src/                      # React frontend
│   ├── components/           # React components
│   │   ├── CrewDashboard.tsx    # Main dashboard
│   │   ├── DataAnalyst.tsx      # Data analysis view
│   │   ├── TradingStrategy.tsx  # Strategy development
│   │   ├── ExecutionPlan.tsx    # Execution planning
│   │   ├── RiskManagement.tsx   # Risk assessment
│   │   ├── BottomNavigation.tsx # Navigation component
│   │   └── ui/              # shadcn/ui components
│   ├── lib/                 # Utility libraries
│   │   ├── api.ts          # API client
│   │   └── utils.ts        # Utility functions
│   ├── hooks/              # Custom React hooks
│   └── pages/              # Page components
├── public/                 # Static assets
├── package.json            # Node.js dependencies
├── tailwind.config.ts     # Tailwind configuration
├── vite.config.ts         # Vite configuration
└── README.md              # This file
```

## 🎯 Core Features

### 1. Multi-Agent AI Analysis
- **Data Analyst Agent**: Extracts current price, volume, market sentiment
- **Strategy Developer**: Creates trading strategies based on market conditions
- **Risk Assessor**: Calculates VaR, exposure limits, stop-loss levels
- **Execution Planner**: Develops detailed trade execution plans
- **Coordinator**: Orchestrates all agents and synthesizes recommendations

### 2. Real-Time Market Data
- Current stock prices and trading volume
- 52-week high/low analysis
- Market capitalization data
- Trading volume analysis
- Sentiment analysis

### 3. Risk Management
- Value at Risk (VaR) calculations
- Portfolio exposure analysis
- Stop-loss level recommendations
- Risk-reward ratio analysis
- Maximum potential loss scenarios

### 4. Strategy Development
- Multiple trading strategies (day trading, swing trading, long-term)
- Capital allocation recommendations
- Entry and exit price targets
- Position sizing calculations
- News-based trading strategies

### 5. Execution Planning
- Detailed trade execution plans
- Order type recommendations
- Position sizing strategies
- Risk management integration
- Performance tracking

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- OpenAI API key
- Serper API key
- Serper.dev MCP Server (for real-time data: Google Search, powerful web scraping)

### Frontend Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Backend Setup
```bash
# Navigate to backend directory
cd Backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install Serper.dev MCP Server
npm install -g serper-search-scrape-mcp-server

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Start the backend server
python app.py
```

### Environment Variables
Create a `.env` file in the Backend directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
SERPER_API_KEY=your_serper_api_key_here
```

### MCP Server Configuration
The application uses the Serper.dev MCP (Model Context Protocol) server for real-time market data:

1. **Install MCP Server**:
   ```bash
   npm install -g serper-search-scrape-mcp-server
   ```

2. **Verify Installation**:
   ```bash
   npx serper-search-scrape-mcp-server --help
   ```

3. **Server Features**:
   - Google Search integration
   - Web scraping capabilities
   - Real-time market data
   - News sentiment analysis

4. **Backend Integration**: The MCP server is integrated in `Backend/L6_collaboration_financial_analysis.py` using:
   - `SerperSearchTool`: For Google search queries
   - `SerperScrapeTool`: For web scraping
   - Subprocess communication with the MCP server

## 🎨 UI/UX Design

### Design System
- **Glassmorphism**: Modern frosted glass effect
- **Color Palette**: Green primary, muted backgrounds
- **Typography**: Clean, readable fonts
- **Icons**: Lucide React icon set
- **Responsive**: Mobile-first design

### Component Architecture
- **Atomic Design**: Reusable components
- **Custom Hooks**: Logic separation
- **Type Safety**: Full TypeScript implementation
- **Accessibility**: ARIA labels and keyboard navigation

## 🔧 API Endpoints

### Backend API (FastAPI)
- `GET /health` - Health check endpoint
- `POST /api/trading/analyze` - Run trading analysis
- `GET /api/health` - Detailed health status

### Request Format
```json
{
  "stock_selection": "AAPL",
  "initial_capital": "100000",
  "risk_tolerance": "Medium",
  "trading_strategy_preference": "Day Trading",
  "news_impact_consideration": true
}
```

### Response Format
```json
{
  "status": "success",
  "result": {
    "full_analysis": "...",
    "agent_outputs": {
      "key_metrics": {...},
      "data_analysis": {...},
      "strategy_development": {...},
      "execution_planning": {...},
      "risk_assessment": {...}
    }
  },
  "timestamp": "2025-01-XX..."
}
```

## 🤖 AI Agent Details

### Data Analyst Agent
- **Role**: Market data extraction and analysis
- **Output**: Current price, volume, sentiment, predictions
- **Data Sources**: Serper API for real-time market data
- **Analysis**: Technical indicators, market trends

### Strategy Developer Agent
- **Role**: Trading strategy creation
- **Output**: Multiple strategy options with allocations
- **Considerations**: Risk tolerance, market conditions, capital
- **Strategies**: Day trading, swing trading, long-term, news-based

### Risk Assessor Agent
- **Role**: Portfolio risk evaluation
- **Output**: VaR calculations, exposure limits, stop-loss levels
- **Metrics**: Maximum potential loss, risk-reward ratios
- **Analysis**: Portfolio-level and strategy-level risk

### Execution Planner Agent
- **Role**: Trade execution planning
- **Output**: Detailed execution plans with entry/exit points
- **Considerations**: Order types, position sizing, timing
- **Integration**: Risk management and strategy alignment

## 📊 Data Flow

1. **User Input**: Stock selection, capital, risk tolerance
2. **Backend Processing**: CrewAI orchestrates agents
3. **Data Analysis**: Real-time market data extraction
4. **Strategy Development**: Multi-strategy creation
5. **Risk Assessment**: Comprehensive risk analysis
6. **Execution Planning**: Detailed trade plans
7. **Frontend Display**: Parsed and formatted results

## 🔒 Security & Best Practices

### API Security
- Environment variable management
- API key protection
- Request validation with Pydantic
- Error handling and logging

### Frontend Security
- Type-safe API calls
- Input validation
- Error boundary implementation
- Secure data handling

### Development Practices
- Code linting with ESLint
- Type checking with TypeScript
- Git version control
- Modular component architecture

## 🧪 Testing

### Frontend Testing
```bash
# Run tests
npm test

# Run linting
npm run lint

# Type checking
npm run type-check
```

### Backend Testing
```bash
# Run tests
python -m pytest

# API testing
python test_api.py
```

## 🚀 Deployment

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy to Vercel/Netlify
# Upload dist/ folder
```

### Backend Deployment
```bash
# Install production dependencies
pip install -r requirements.txt

# Run with Gunicorn
gunicorn app:app -w 4 -k uvicorn.workers.UvicornWorker

# Or with Uvicorn directly
uvicorn app:app --host 0.0.0.0 --port 8000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **CrewAI**: Multi-agent AI orchestration framework
- **OpenAI**: GPT-4 API for AI analysis
- **Serper**: Real-time data API, Google Search, web scraping.
- **shadcn/ui**: High-quality React components
- **Tailwind CSS**: Utility-first CSS framework

---

**AI Trader Multi-Agent Crew** - Orchestrating specialized AI agents for intelligent trading decisions.
