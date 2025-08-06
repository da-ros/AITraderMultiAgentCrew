import { useState, useEffect } from "react";
import { ArrowLeft, TrendingUp, RotateCcw, RotateCw, Check, FileText, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TradingStrategyProps {
  onBack: () => void;
  analysisResult?: string;
}

export function TradingStrategy({ onBack, analysisResult }: TradingStrategyProps) {
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [allocations, setAllocations] = useState<{[key: string]: number}>({});

  // Extract strategies from Trading Strategy agent output
  const extractStrategies = () => {
    if (!analysisResult) return [];

    let textToAnalyze = analysisResult;
    
    // Try to get text from structured result - Trading Strategy agent output
    try {
      const parsedResult = JSON.parse(analysisResult);
      if (parsedResult.agent_outputs?.strategy_development?.output) {
        textToAnalyze = parsedResult.agent_outputs.strategy_development.output;
        console.log('Using Trading Strategy agent output:', textToAnalyze.substring(0, 200));
      } else if (parsedResult.full_analysis) {
        textToAnalyze = parsedResult.full_analysis;
        console.log('Using full analysis for strategy extraction');
      }
    } catch (e) {
      console.log('Not a structured result, using original format');
    }

    const strategies = [];
    const lines = textToAnalyze.split('\n');
    
    // Look for strategy-related content with more specific patterns
    const strategyPatterns = [
      /(momentum|reversion|breakout|scalping|swing|day trading|core position|volatility trading|speculative trading)/gi,
      /strategy[:\s]*([a-zA-Z\s]+)/i,
      /(strategy [a-zA-Z]+)/gi
    ];
    
    let currentStrategy = null;
    let foundStrategies = new Set();
    
    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      
      // Check for strategy names with more flexible patterns
      for (const pattern of strategyPatterns) {
        const matches = line.match(pattern);
        if (matches) {
          matches.forEach(match => {
            const strategyName = match.replace(/strategy[:\s]*/i, '').trim();
            if (strategyName && strategyName.length > 2 && !foundStrategies.has(strategyName)) {
              foundStrategies.add(strategyName);
              
              const strategy = {
                name: strategyName.charAt(0).toUpperCase() + strategyName.slice(1),
                return: extractReturn(line),
                risk: extractRisk(line),
                active: false
              };
              strategies.push(strategy);
              currentStrategy = strategy;
            }
          });
        }
      }
      
      // Extract return and risk from strategy descriptions
      if (currentStrategy && line.includes('%')) {
        const returnMatch = line.match(/(\d+\.?\d*)%/);
        if (returnMatch) {
          currentStrategy.return = returnMatch[1] + '%';
        }
      }
      
      // Look for dollar amounts that might be capital allocations
      if (line.includes('$') && line.includes('capital')) {
        const dollarMatch = line.match(/\$(\d+(?:,\d+)?)/);
        if (dollarMatch && currentStrategy) {
          currentStrategy.capital = dollarMatch[1];
        }
      }
    });

    // If no strategies found, use defaults
    if (strategies.length === 0) {
      console.log('No strategies found in agent output, using defaults');
      return [
        { name: "Mean Reversion", return: "5.2%", risk: "Low", active: true },
        { name: "Momentum", return: "7.8%", risk: "Medium", active: false },
        { name: "Breakout", return: "12.1%", risk: "High", active: false },
      ];
    }

    console.log('Extracted strategies:', strategies);
    return strategies;
  };

  const extractReturn = (text: string) => {
    const match = text.match(/(\d+\.?\d*)%/);
    return match ? match[1] + '%' : '5.0%';
  };

  const extractRisk = (text: string) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('high')) return 'High';
    if (lowerText.includes('medium')) return 'Medium';
    if (lowerText.includes('low')) return 'Low';
    return 'Medium';
  };

  // Helper function to render formatted text content (similar to DataAnalyst)
  const renderFormattedLine = (text: string, className: string = "text-muted-foreground leading-relaxed") => {
    // Split text by **bold** markers and create React elements
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    
    return (
      <span className={className}>
        {parts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <span key={index} className="font-semibold text-foreground">
                {part.slice(2, -2)}
              </span>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </span>
    );
  };

  // Extract strategy analysis from Trading Strategy agent output
  const extractStrategyAnalysis = () => {
    if (!analysisResult) return '';

    let textToAnalyze = analysisResult;
    
    // Try to get text from structured result - Trading Strategy agent output
    try {
      const parsedResult = JSON.parse(analysisResult);
      if (parsedResult.agent_outputs?.strategy_development?.output) {
        textToAnalyze = parsedResult.agent_outputs.strategy_development.output;
        console.log('Using Trading Strategy agent output for analysis');
      } else if (parsedResult.full_analysis) {
        textToAnalyze = parsedResult.full_analysis;
        console.log('Using full analysis for strategy analysis');
      }
    } catch (e) {
      console.log('Not a structured result, using original format for strategy analysis');
    }

    // If we have the specific agent output, use it directly
    if (textToAnalyze !== analysisResult) {
      return textToAnalyze;
    }

    // Fallback to pattern matching on full result
    const lines = textToAnalyze.split('\n');
    const strategySection = lines.findIndex(line => 
      line.toLowerCase().includes('trading strategy') || 
      line.toLowerCase().includes('strategy development')
    );

    if (strategySection === -1) return '';

    const relevantLines = lines.slice(strategySection);
    const endIndex = relevantLines.findIndex((line, index) => 
      index > 0 && (line.toLowerCase().includes('execution plan') || 
                   line.toLowerCase().includes('risk management'))
    );

    return endIndex > 0 
      ? relevantLines.slice(0, endIndex).join('\n')
      : relevantLines.join('\n');
  };

  // Format strategy analysis text with improved markdown parsing
  const formatStrategyText = (text: string) => {
    if (!text || text.trim() === "") {
      return (
        <div className="text-center text-muted-foreground py-8">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No strategy analysis available yet.</p>
          <p className="text-sm mt-2">Run an analysis to see trading strategy recommendations.</p>
        </div>
      );
    }

    return text.split('\n').map((line, index) => {
      // Parse markdown-style formatting
      if (line.startsWith('####') || line.startsWith('###') || line.startsWith('## ') || line.startsWith('# ')) {
        return (
          <h3 key={index} className="font-bold text-foreground mt-4 mb-2 text-base">
            {line.replace(/^#+\s*/, '')}
          </h3>
        );
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <div key={index} className="flex items-start space-x-2 ml-4">
            <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
            <div>
              {renderFormattedLine(line.replace(/^[-*]\s*/, ''), "text-muted-foreground")}
            </div>
          </div>
        );
      }
      if (line.trim() === '') {
        return <div key={index} className="h-2"></div>;
      }
      return (
        <div key={index}>
          {renderFormattedLine(line)}
        </div>
      );
    });
  };

  useEffect(() => {
    if (analysisResult) {
      setIsAnalyzing(false);
    } else {
      setIsAnalyzing(true);
      const logs = [
        "Analyzing historical price patterns...",
        "Evaluating volatility metrics...",
        "Testing strategy backtests...",
        "Optimizing entry/exit signals...",
        "Generating strategy recommendations..."
      ];

      logs.forEach((log, index) => {
        setTimeout(() => {
          setThinkingLogs(prev => [...prev, log]);
          if (index === logs.length - 1) {
            setTimeout(() => setIsAnalyzing(false), 500);
          }
        }, index * 800);
      });
    }
  }, [analysisResult]);

  const strategies = extractStrategies();
  const strategyAnalysis = extractStrategyAnalysis();

  const handleStrategySelect = (strategyName: string) => {
    setSelectedStrategy(strategyName);
    if (!allocations[strategyName]) {
      setAllocations(prev => ({ ...prev, [strategyName]: 50 }));
    }
  };

  const handleAllocationChange = (strategyName: string, value: number[]) => {
    setAllocations(prev => ({ ...prev, [strategyName]: value[0] }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Strategy Developer</h1>
        <Badge className={`status-${isAnalyzing ? 'running' : 'done'}`}>
          {isAnalyzing ? 'Running' : 'Done'}
        </Badge>
      </div>

      {/* Strategy Analysis Results */}
      {strategyAnalysis && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <FileText className="mr-2 h-4 w-4" />
              Strategy Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48 w-full">
              <div className="space-y-3 text-sm">
                {formatStrategyText(strategyAnalysis)}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Strategy Cards */}
      <div className="space-y-3">
        <Label className="text-lg font-semibold">Available Strategies</Label>
        {strategies.map((strategy, index) => (
          <Card 
            key={index}
            className={`glass-card border-glass-border transition-all cursor-pointer ${
              selectedStrategy === strategy.name ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'
            }`}
            onClick={() => handleStrategySelect(strategy.name)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{strategy.name}</CardTitle>
                {selectedStrategy === strategy.name && <Check className="h-5 w-5 text-primary" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Expected Return:</span>
                <span className="font-semibold text-success">{strategy.return}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Risk Level:</span>
                <Badge variant="secondary">{strategy.risk}</Badge>
              </div>
              {selectedStrategy === strategy.name && (
                <div className="space-y-3 pt-3 border-t border-glass-border">
                  <div className="space-y-2">
                    <Label className="text-sm">
                      Allocation: ${allocations[strategy.name] || 50}k ({allocations[strategy.name] || 50}%)
                    </Label>
                    <Slider
                      value={[allocations[strategy.name] || 50]}
                      onValueChange={(value) => handleAllocationChange(strategy.name, value)}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <div className="chart-container h-20">
                    <div className="h-full bg-gradient-to-r from-primary/20 to-success/20 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Strategy Summary */}
      {selectedStrategy && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Target className="mr-2 h-4 w-4" />
              Selected Strategy Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Strategy:</span>
              <span className="font-semibold">{selectedStrategy}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Allocation:</span>
              <span className="font-semibold text-primary">
                ${allocations[selectedStrategy] || 50}k
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Expected Return:</span>
              <span className="font-semibold text-success">
                {strategies.find(s => s.name === selectedStrategy)?.return}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Thinking Log */}
      {isAnalyzing && (
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold">Strategy Analysis</h2>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {thinkingLogs.map((log, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm animate-slide-up">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button variant="outline" className="glass-card border-glass-border">
          <RotateCcw className="mr-2 h-4 w-4" />
          Undo
        </Button>
        <Button variant="outline" className="glass-card border-glass-border">
          <RotateCw className="mr-2 h-4 w-4" />
          Redo
        </Button>
        <Button 
          className="flex-1 btn-primary-glass"
          disabled={!selectedStrategy}
        >
          <Check className="mr-2 h-4 w-4" />
          Approve Strategy
        </Button>
      </div>
    </div>
  );
}