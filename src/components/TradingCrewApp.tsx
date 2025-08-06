import { useState } from "react";
import { CrewDashboard } from "./CrewDashboard";
import { DataAnalyst } from "./DataAnalyst";
import { TradingStrategy } from "./TradingStrategy";
import { ExecutionPlan } from "./ExecutionPlan";
import { RiskManagement } from "./RiskManagement";
import { BottomNavigation, AgentType } from "./BottomNavigation";

export function TradingCrewApp() {
  const [currentAgent, setCurrentAgent] = useState<AgentType>('dashboard');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  // Lift input state to parent to persist across tab changes
  const [stock, setStock] = useState("");
  const [capital, setCapital] = useState("");
  const [riskTolerance, setRiskTolerance] = useState("Medium");
  const [strategy, setStrategy] = useState("Day Trading");
  const [newsImpact, setNewsImpact] = useState(true);

  const handleRunAnalysis = () => {
    setCurrentAgent('data-analyst');
  };

  const handleBackToDashboard = () => {
    setCurrentAgent('dashboard');
  };

  const handleAnalysisComplete = (result: string) => {
    setAnalysisResult(result);
  };

  const renderCurrentAgent = () => {
    switch (currentAgent) {
      case 'dashboard':
        return (
          <CrewDashboard 
            onRunAnalysis={handleRunAnalysis} 
            onAnalysisComplete={handleAnalysisComplete}
            analysisResult={analysisResult}
            stock={stock}
            setStock={setStock}
            capital={capital}
            setCapital={setCapital}
            riskTolerance={riskTolerance}
            setRiskTolerance={setRiskTolerance}
            strategy={strategy}
            setStrategy={setStrategy}
            newsImpact={newsImpact}
            setNewsImpact={setNewsImpact}
          />
        );
      case 'data-analyst':
        return (
          <DataAnalyst 
            onBack={handleBackToDashboard} 
            analysisResult={analysisResult}
          />
        );
      case 'strategy':
        return (
          <TradingStrategy 
            onBack={handleBackToDashboard} 
            analysisResult={analysisResult}
          />
        );
      case 'execution':
        return (
          <ExecutionPlan 
            onBack={handleBackToDashboard} 
            analysisResult={analysisResult}
          />
        );
      case 'risk':
        return (
          <RiskManagement 
            onBack={handleBackToDashboard} 
            analysisResult={analysisResult}
          />
        );
      default:
        return (
          <CrewDashboard
            onRunAnalysis={handleRunAnalysis} 
            onAnalysisComplete={handleAnalysisComplete}
            analysisResult={analysisResult}
            stock={stock}
            setStock={setStock}
            capital={capital}
            setCapital={setCapital}
            riskTolerance={riskTolerance}
            setRiskTolerance={setRiskTolerance}
            strategy={strategy}
            setStrategy={setStrategy}
            newsImpact={newsImpact}
            setNewsImpact={setNewsImpact}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/50">
      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 pb-24">
        {/* App Header */}
        <div className="text-center mb-8">
          <div className="glass-card px-6 py-4 rounded-3xl mb-4 bg-gradient-to-r from-primary/10 to-primary-glow/10">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              AI Trading Crew
            </h1>
            <p className="text-muted-foreground mt-2">
              Orchestrating specialized AI agents for intelligent trading decisions
            </p>
          </div>
        </div>

        {/* Current Agent View */}
        <div className="max-w-2xl mx-auto">
          {renderCurrentAgent()}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        currentAgent={currentAgent}
        onAgentChange={setCurrentAgent}
      />
    </div>
  );
}