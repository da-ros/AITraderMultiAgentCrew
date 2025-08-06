import { useState, useEffect } from "react";
import { ChevronDown, Play, Info, AlertCircle, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiClient, TradingRequest } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CrewDashboardProps {
  onRunAnalysis: () => void;
  onAnalysisComplete?: (result: string) => void;
  analysisResult?: string;
  stock: string;
  setStock: (value: string) => void;
  capital: string;
  setCapital: (value: string) => void;
  riskTolerance: string;
  setRiskTolerance: (value: string) => void;
  strategy: string;
  setStrategy: (value: string) => void;
  newsImpact: boolean;
  setNewsImpact: (value: boolean) => void;
}

// Helper function to render formatted text content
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

export function CrewDashboard({ 
  onRunAnalysis, 
  onAnalysisComplete, 
  analysisResult,
  stock,
  setStock,
  capital,
  setCapital,
  riskTolerance,
  setRiskTolerance,
  strategy,
  setStrategy,
  newsImpact,
  setNewsImpact
}: CrewDashboardProps) {
  const [isLoading, setIsLoading] = useState(false);
  // Store the actual values that were analyzed
  const [analyzedStock, setAnalyzedStock] = useState<string>("");
  const [analyzedCapital, setAnalyzedCapital] = useState<string>("");
  const [apiStatus, setApiStatus] = useState<{
    healthy: boolean;
    openaiConfigured: boolean;
    serperConfigured: boolean;
  } | null>(null);


  const { toast } = useToast();

  // Check API health on component mount and when loading state changes
  useEffect(() => {
    if (apiStatus === null) {
      checkApiHealth();
    }
  }, [apiStatus]);

  // Re-check API health when loading state changes (to catch successful connections)
  useEffect(() => {
    if (!isLoading && !apiStatus?.healthy) {
      // Re-check health after a short delay when not loading
      const timer = setTimeout(() => {
        checkApiHealth();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, apiStatus?.healthy]);



  const checkApiHealth = async () => {
    try {
      console.log('Checking API health...');
      const health = await apiClient.healthCheck();
      console.log('API health response:', health);
      setApiStatus({
        healthy: health.status === 'healthy',
        openaiConfigured: health.openai_key_configured,
        serperConfigured: health.serper_key_configured,
      });
    } catch (error) {
      console.error('API health check failed:', error);
      setApiStatus({
        healthy: false,
        openaiConfigured: false,
        serperConfigured: false,
      });
    }
  };

  const handleRunAnalysis = async () => {
    // If we don't have API status, try to check it first
    if (!apiStatus) {
      await checkApiHealth();
    }

    if (!apiStatus?.healthy) {
      toast({
        title: "API Unavailable",
        description: "Backend service is not running. Please start the backend server with: python Backend/app.py",
        variant: "destructive",
      });
      return;
    }

    if (!apiStatus.openaiConfigured || !apiStatus.serperConfigured) {
      toast({
        title: "Configuration Error",
        description: "OpenAI or Serper API keys are not configured in the backend. Please check your .env file.",
        variant: "destructive",
      });
      return;
    }

    // Validate that stock and capital are provided
    if (!stock || !capital) {
      toast({
        title: "Missing Information",
        description: "Please select a stock and enter initial capital before running the analysis.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Update API status to show backend is connected during analysis
      setApiStatus(prev => prev ? { ...prev, healthy: true } : null);

      const request: TradingRequest = {
        stock_selection: stock,
        initial_capital: capital,
        risk_tolerance: riskTolerance,
        trading_strategy_preference: strategy,
        news_impact_consideration: newsImpact,
      };

      // Store the actual values that were sent for analysis
      setAnalyzedStock(stock);
      setAnalyzedCapital(capital);

      console.log('Sending analysis request:', request);
      const response = await apiClient.runTradingAnalysis(request);
      
      if (response.status === 'success' && response.result) {
        console.log('Analysis completed successfully, result length:', response.result.length);
        
        // Try to parse structured result, fallback to original format
        let finalResult = response.result;
        try {
          const parsedResult = JSON.parse(response.result);
          if (parsedResult.full_analysis) {
            console.log('Structured result detected with agent outputs');
            finalResult = JSON.stringify(parsedResult); // Keep as structured JSON for components
          }
        } catch (e) {
          console.log('Using original result format');
          // Keep original result format
        }
        
        toast({
          title: "Analysis Complete",
          description: "Trading analysis has been completed successfully.",
        });
        
        if (onAnalysisComplete) {
          onAnalysisComplete(finalResult);
        }
        
        onRunAnalysis();
      } else {
        throw new Error(response.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      
      // Check if it's a connection error
      if (error instanceof Error && error.message.includes('fetch')) {
        setApiStatus(prev => prev ? { ...prev, healthy: false } : null);
      }
      
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-foreground">Crew Dashboard</h1>
      </div>

      {/* Debug info for analysis result */}
      {!isLoading && !analysisResult && (
        <Card className="glass-card border-glass-border">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">No analysis results available yet. Run an analysis to see the complete crew output here.</p>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results Summary */}
      {analysisResult && analysisResult.length > 0 ? (
        <div className="space-y-4">
          <Card className="glass-card border-glass-border border-green-500/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                ✅ Crew Analysis Complete - Full Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Stock Analyzed:</span>
                  <span className="font-semibold">{analyzedStock || stock || "Not selected"}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Initial Capital:</span>
                  <span className="font-semibold">{analyzedCapital || capital ? `$${analyzedCapital || capital}` : "Not set"}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Analysis Length:</span>
                  <span className="font-semibold">{analysisResult?.length || 0} characters</span>
                </div>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                <p>✅ Analysis completed successfully. View the complete formatted report below.</p>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-2 gap-4">
            <Card className="glass-card border-glass-border">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">4</p>
                <p className="text-sm text-muted-foreground">Agents Completed</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-glass-border">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-success">100%</p>
                <p className="text-sm text-muted-foreground">Analysis Complete</p>
              </CardContent>
            </Card>
          </div>
          
          {/* Complete Crew Output */}
          <Card className="glass-card border-glass-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                📊 Complete AI Crew Analysis Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 w-full">
                <div className="space-y-3 text-sm">
                  {analysisResult && (() => {
                    // Try to parse structured result, fallback to original format
                    let textToDisplay = analysisResult;
                    try {
                      const parsedResult = JSON.parse(analysisResult);
                      if (parsedResult.full_analysis) {
                        textToDisplay = parsedResult.full_analysis;
                      }
                    } catch (e) {
                      // Use original format
                    }
                    
                    return textToDisplay.split('\n').map((line, index) => {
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
                  })()}
                </div>
              </ScrollArea>
              <div className="mt-4 pt-4 border-t border-glass-border">
                <Button 
                  onClick={() => {
                    let textToCopy = analysisResult;
                    try {
                      const parsedResult = JSON.parse(analysisResult);
                      if (parsedResult.full_analysis) {
                        textToCopy = parsedResult.full_analysis;
                      }
                    } catch (e) {
                      // Use original format
                    }
                    navigator.clipboard.writeText(textToCopy);
                  }}
                  variant="outline" 
                  size="sm"
                  className="w-full"
                >
                  📋 Copy Full Report to Clipboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}


      {/* API Status - Only show when disconnected, not loading, and no analysis result */}
      {apiStatus && !apiStatus.healthy && !isLoading && !analysisResult && (
        <div className="glass-card p-4 rounded-2xl border-red-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">Backend Disconnected</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={checkApiHealth}
              className="h-6 px-2 text-xs"
            >
              Refresh
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Start the backend server with: python Backend/app.py
          </p>
        </div>
      )}

      {/* Configuration Cards */}
      <div className="space-y-4">
        {/* Stock Selection */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <Label className="text-lg font-semibold">Stock Selection</Label>
          <Select value={stock} onValueChange={setStock}>
            <SelectTrigger className="glass-card border-glass-border">
              <SelectValue placeholder="Select a stock..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AAPL">AAPL - Apple Inc.</SelectItem>
              <SelectItem value="GOOGL">GOOGL - Alphabet Inc.</SelectItem>
              <SelectItem value="MSFT">MSFT - Microsoft Corp.</SelectItem>
              <SelectItem value="TSLA">TSLA - Tesla Inc.</SelectItem>
              <SelectItem value="NVDA">NVDA - NVIDIA Corp.</SelectItem>
              <SelectItem value="META">META - Meta Platforms Inc.</SelectItem>
              <SelectItem value="AMZN">AMZN - Amazon.com Inc.</SelectItem>
              <SelectItem value="NFLX">NFLX - Netflix Inc.</SelectItem>
              <SelectItem value="CRM">CRM - Salesforce Inc.</SelectItem>
              <SelectItem value="ADBE">ADBE - Adobe Inc.</SelectItem>
              <SelectItem value="SNOW">SNOW - Snowflake Inc.</SelectItem>
              <SelectItem value="PLTR">PLTR - Palantir Technologies Inc.</SelectItem>
              <SelectItem value="COIN">COIN - Coinbase Global Inc.</SelectItem>
              <SelectItem value="UBER">UBER - Uber Technologies Inc.</SelectItem>
              <SelectItem value="SPOT">SPOT - Spotify Technology S.A.</SelectItem>
              <SelectItem value="ZM">ZM - Zoom Video Communications Inc.</SelectItem>
              <SelectItem value="SQ">SQ - Block Inc. (Square)</SelectItem>
              <SelectItem value="SHOP">SHOP - Shopify Inc.</SelectItem>
              <SelectItem value="ROKU">ROKU - Roku Inc.</SelectItem>
              <SelectItem value="SNAP">SNAP - Snap Inc.</SelectItem>
              <SelectItem value="PINS">PINS - Pinterest Inc.</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Initial Capital */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <Label className="text-lg font-semibold">Initial Capital</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              className="pl-8 glass-card border-glass-border text-lg font-medium"
              placeholder="0"
            />
          </div>
        </div>

        {/* Risk Tolerance */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <Label className="text-lg font-semibold">Risk Tolerance</Label>
          <RadioGroup value={riskTolerance} onValueChange={setRiskTolerance} className="flex gap-4">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Low" />
              <Label htmlFor="low">Low</Label>
            </div>
            <div className="flex items-center space-x-2 glass-card px-4 py-2 rounded-xl bg-primary-light">
              <RadioGroupItem value="Medium" />
              <Label htmlFor="medium" className="font-medium">Medium</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="High" />
              <Label htmlFor="high">High</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Strategy Preference */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <Label className="text-lg font-semibold">Strategy Preference</Label>
          <Select value={strategy} onValueChange={setStrategy}>
            <SelectTrigger className="glass-card border-glass-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Day Trading">Day Trading</SelectItem>
              <SelectItem value="Swing Trading">Swing Trading</SelectItem>
              <SelectItem value="Scalping">Scalping</SelectItem>
              <SelectItem value="Momentum Trading">Momentum Trading</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* News Impact Toggle */}
        <div className="glass-card p-6 rounded-2xl">
          <div className="flex items-center justify-between">
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    className="flex items-center space-x-2 cursor-help hover:opacity-80 transition-opacity"
                    title="When enabled, the AI crew will consider recent news, market sentiment, and earnings announcements when making trading decisions."
                  >
                    <Label className="text-lg font-semibold">News Impact Analysis</Label>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs bg-background border border-border shadow-lg">
                  <p>When enabled, the AI crew will consider recent news, market sentiment, and earnings announcements when making trading decisions.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Checkbox
              checked={newsImpact}
              onCheckedChange={(checked) => setNewsImpact(checked === true)}
              className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Run Button */}
      <Button
        onClick={handleRunAnalysis}
        disabled={isLoading || !apiStatus?.healthy}
        className="w-full btn-primary-glass h-14 text-lg font-semibold rounded-2xl"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Running Analysis...
          </>
        ) : (
          <>
            <Play className="mr-2 h-5 w-5" />
            Run Analysis
          </>
        )}
      </Button>

    </div>
  );
}