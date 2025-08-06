# AI Trading Crew - Setup Guide

This guide will help you set up and run the integrated AI Trading Crew application with both frontend and backend components.

## Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- pip (Python package manager)

## Backend Setup

### 1. Install Python Dependencies

```bash
cd Backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `Backend` directory:

```bash
# Backend/.env
OPENAI_API_KEY=your_openai_api_key_here
SERPER_API_KEY=your_serper_api_key_here
```

**Required API Keys:**
- **OpenAI API Key**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)
- **Serper API Key**: Get from [Serper.dev](https://serper.dev) for web search capabilities

### 3. Test Backend

```bash
cd Backend
python app.py
```

The backend should start on `http://localhost:8000`. You can test it by visiting `http://localhost:8000/health`

## Frontend Setup

### 1. Install Node.js Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

Create a `.env` file in the root directory:

```bash
# .env
VITE_API_URL=http://localhost:8000
```

### 3. Start Frontend Development Server

```bash
npm run dev
```

The frontend should start on `http://localhost:8080`

## Running the Full Application

### Option 1: Run Both Services Separately

**Terminal 1 - Backend:**
```bash
cd Backend
python app.py
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### Option 2: Run Both Services Together

```bash
npm run dev:full
```

This will start both the backend (port 8000) and frontend (port 8080) concurrently.

## Application Flow

1. **Dashboard**: Configure trading parameters (stock, capital, risk tolerance, etc.)
2. **Run Analysis**: Click "Run Analysis" to trigger the AI crew
3. **Data Analyst**: View market analysis and insights
4. **Trading Strategy**: Review and approve trading strategies
5. **Execution Plan**: See detailed trade execution plans
6. **Risk Management**: Review risk assessments and recommendations

## API Endpoints

### Health Check
- `GET /health` - Check backend status and API key configuration

### Trading Analysis
- `POST /api/trading/analyze` - Run complete trading analysis
- `GET /api/trading/status/{job_id}` - Check analysis status (future feature)

## Troubleshooting

### Backend Issues

1. **Module not found errors**: Ensure you're in the Backend directory when running `python app.py`
2. **API key errors**: Verify your `.env` file has the correct API keys
3. **Port already in use**: Change the port in `app.py` or kill the process using port 8000

### Frontend Issues

1. **CORS errors**: Ensure the backend is running on port 8000
2. **API connection failed**: Check that the backend URL is correct in the frontend configuration
3. **Build errors**: Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Common Issues

1. **"Backend Disconnected" message**: Start the backend server first
2. **Analysis fails**: Check that both OpenAI and Serper API keys are configured
3. **Slow analysis**: The AI crew analysis can take 1-3 minutes depending on the complexity

## Development

### Backend Development
- Main file: `Backend/app.py`
- CrewAI logic: `Backend/L6_collaboration_financial_analysis.py`
- Utilities: `Backend/utils.py`

### Frontend Development
- Main app: `src/components/TradingCrewApp.tsx`
- Dashboard: `src/components/CrewDashboard.tsx`
- API client: `src/lib/api.ts`

## Production Deployment

### Backend Deployment
1. Set up a Python environment on your server
2. Install dependencies: `pip install -r Backend/requirements.txt`
3. Configure environment variables
4. Run with a process manager like PM2 or systemd

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to your web server
3. Configure the API URL for production

## Security Notes

- Never commit API keys to version control
- Use environment variables for all sensitive configuration
- Consider rate limiting for production deployments
- Implement proper authentication for production use

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Ensure all environment variables are configured
4. Check the browser console and backend logs for error messages 