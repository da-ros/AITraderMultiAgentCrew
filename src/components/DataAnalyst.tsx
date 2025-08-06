import { useState, useEffect } from "react";
import { ArrowLeft, TrendingUp, RefreshCw, Share, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DataAnalystProps {
  onBack: () => void;
  analysisResult?: string;
}

export function DataAnalyst({ onBack, analysisResult }: DataAnalystProps) {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);

  useEffect(() => {
    if (analysisResult) {
      // Analysis is complete, show results
      setIsRunning(false);
      setProgress(100);
    } else {
      // Simulate analysis progress
      setIsRunning(true);
      const timer = setInterval(() => {
        if (progress < 100) {
          setProgress(prev => prev + 10);
        } else {
          setIsRunning(false);
        }
      }, 500);

      return () => clearInterval(timer);
    }
  }, [progress, analysisResult]);

  useEffect(() => {
    if (!analysisResult) {
      const logs = [
        "Scraping news sources...",
        "Analyzing market data...",
        "Calculating trend predictions...",
        "Running sentiment analysis...",
        "Modeling ML predictions..."
      ];

      logs.forEach((log, index) => {
        setTimeout(() => {
          setThinkingLogs(prev => [...prev, log]);
        }, index * 800);
      });
    }
  }, [analysisResult]);



  // Extract metrics from analysis result
  const extractMetrics = () => {
    if (!analysisResult) return { price: null, volume: null, sentiment: null, prediction: null };

    let textToAnalyze_data_analyst = analysisResult;
    
    // Try to get text from structured result
    try {
      const parsedResult = JSON.parse(analysisResult);
      if (parsedResult.agent_outputs?.data_analyst_combined?.output) {
        textToAnalyze_data_analyst = parsedResult.agent_outputs.data_analyst_combined.output;
      } else if (parsedResult.agent_outputs?.data_analysis?.output) {
        textToAnalyze_data_analyst = parsedResult.agent_outputs.data_analysis.output;
      } else if (parsedResult.full_analysis) {
        textToAnalyze_data_analyst = parsedResult.full_analysis;
      }
    } catch (e) {
      // Use original result
    }

    const lines = textToAnalyze_data_analyst.split('\n');
    const metrics = {
      price: null,
      volume: null,
      sentiment: null,
      prediction: null
    };

    // Extract price information (look for current price patterns)
    const priceMatches = [
      textToAnalyze_data_analyst.match(/current\s+price[:\s]*\$?(\d+(?:,\d+)?(?:\.\d+)?)/i),
      textToAnalyze_data_analyst.match(/price[:\s]*\$(\d+(?:,\d+)?(?:\.\d+)?)/i),
      textToAnalyze_data_analyst.match(/\$(\d+(?:,\d+)?(?:\.\d+))/),
      // New specific format from backend
      textToAnalyze_data_analyst.match(/current\s+price[:\s]*\$(\d+(?:,\d+)?(?:\.\d+)?)/i),
      textToAnalyze_data_analyst.match(/current\s+price[:\s]*(\d+(?:,\d+)?(?:\.\d+)?)/i),
    ];
    for (const match of priceMatches) {
      if (match) {
        metrics.price = match[1].replace(/,/g, '');
        break;
      }
    }

    // Extract volume information (look for various volume patterns)
    const volumeMatches = [
      // First try to parse JSON from key_metrics if available
      (() => {
        try {
          const parsedResult = JSON.parse(analysisResult);
          if (parsedResult.agent_outputs?.key_metrics?.output) {
            const keyMetrics = JSON.parse(parsedResult.agent_outputs.key_metrics.output);
            if (keyMetrics["Trading Volume"]) {
              console.log('Found volume from JSON:', keyMetrics["Trading Volume"]);
              return keyMetrics["Trading Volume"];
            }
          }
        } catch (e) {
          console.log('JSON parsing failed for volume:', e);
        }
        return null;
      })(),
      // New specific format from backend - "Volume: 1,568,007 shares traded"
      textToAnalyze_data_analyst.match(/volume[:\s]*(\d+(?:,\d+)*)\s*shares\s*traded/i),
      textToAnalyze_data_analyst.match(/volume[:\s]*(\d+(?:,\d+)*)\s*shares/i),
      textToAnalyze_data_analyst.match(/volume[:\s]*(\d+(?:,\d+)*(?:\.\d+)?(?:\s*[KMB])?)\s*(?:shares|million|thousand|billion)?/i),
      // Trading volume patterns
      textToAnalyze_data_analyst.match(/trading\s+volume[:\s]*(\d+(?:,\d+)*(?:\.\d+)?(?:\s*[KMB])?)\s*(?:shares|million|thousand|billion)?/i),
      textToAnalyze_data_analyst.match(/trading\s+volume[:\s]*(\d+(?:,\d+)*(?:\.\d+)?(?:\s*[KMB])?)\s*shares/i),
      // Look for specific volume patterns from the crew output
      textToAnalyze_data_analyst.match(/(\d+(?:,\d+)*)\s*shares/i),
      textToAnalyze_data_analyst.match(/shares[:\s]*(\d+(?:,\d+)*)/i),
      // Look for any large number that might be volume (but be more specific)
      textToAnalyze_data_analyst.match(/(\d{6,})\s*(?:shares|volume|trading)/i),
    ];
    
    console.log('Volume extraction - text sample:', textToAnalyze_data_analyst.substring(0, 500));
    
    for (const match of volumeMatches) {
      if (match) {
        let volume = match;
        console.log('Volume match found:', match);
        
        // If it's already a string (from JSON), use it directly
        if (typeof volume === 'string') {
          console.log('Processing volume from JSON:', volume);
          // If it's a large number without suffix, add M
          if (/^\d{6,}$/.test(volume)) {
            volume = (parseInt(volume) / 1000000).toFixed(1) + 'M';
          }
          metrics.volume = volume;
          break;
        }
        
        // Handle regex match results
        if (match[1]) {
          volume = match[1].trim();
          console.log('Volume from regex:', match[0], '->', volume);
          
          // Validate that this looks like a real volume (should be large)
          const volumeNum = parseInt(volume.replace(/,/g, ''));
          if (volumeNum < 100000) {
            console.log('Skipping small volume:', volumeNum);
            continue; // Skip small numbers that are likely not volume
          }
          
          // Ensure M suffix is included for display
          if (/^\d+\.?\d*$/.test(volume) && /million|M/i.test(match[0])) {
            volume += 'M';
          }
          // If it's a large number without suffix, add M
          if (/^\d{6,}$/.test(volume)) {
            volume = (parseInt(volume) / 1000000).toFixed(1) + 'M';
          }
          metrics.volume = volume;
          break;
        }
      }
    }
    
    console.log('Extracted metrics:', metrics);

    // Extract sentiment score
    const sentimentMatch = textToAnalyze_data_analyst.match(/sentiment[:\s]+([+-]?\d+\.?\d*)/i);
    if (sentimentMatch) {
      metrics.sentiment = sentimentMatch[1];
    }

    // Extract prediction percentage
    const predictionMatches = [
      textToAnalyze_data_analyst.match(/predicting\s+move[:\s]*([+-]?\d+\.?\d*%?)/i),
      textToAnalyze_data_analyst.match(/([+-]?\d+\.?\d*%?)\s*(?:over\s+next|move|change)/i),
      textToAnalyze_data_analyst.match(/target[:\s]*([+-]?\d+\.?\d*%?)/i),
    ];
    for (const match of predictionMatches) {
      if (match) {
        metrics.prediction = match[1];
        break;
      }
    }

    return metrics;
  };

  // Extract the Data Analyst agent's output from structured result
  const extractDataAnalystOutput = () => {
    if (!analysisResult) return "";

    // Try to parse structured result first
    try {
      const parsedResult = JSON.parse(analysisResult);
      if (parsedResult.agent_outputs) {
        // First try the combined data analyst output (both key_metrics + data_analysis)
        if (parsedResult.agent_outputs.data_analyst_combined) {
          console.log('Using combined data analyst output');
          return parsedResult.agent_outputs.data_analyst_combined.output;
        }
        
        // Fallback to individual data analysis task
        if (parsedResult.agent_outputs.data_analysis) {
          console.log('Using data analysis task output');
          return parsedResult.agent_outputs.data_analysis.output;
        }
        
        // Fallback to key metrics task
        if (parsedResult.agent_outputs.key_metrics) {
          console.log('Using key metrics task output');
          return parsedResult.agent_outputs.key_metrics.output;
        }
      }
      
      // If structured but no agent outputs, use full analysis
      if (parsedResult.full_analysis) {
        console.log('Using full analysis from structured result');
        return parsedResult.full_analysis;
      }
    } catch (e) {
      // Not a structured result, continue with pattern matching
      console.log('Not a structured result, using pattern matching');
    }

  //   // Original pattern matching logic as fallback
  //   const lines = analysisResult.split('\n');
    
  //   // Look for various Data Analyst patterns
  //   const patterns = [
  //     /data\s+analyst/i,
  //     /financial\s+data\s+analyst/i,
  //     /market\s+data\s+analysis/i,
  //     /technical\s+analysis/i,
  //     /#.*data.*analyst/i
  //   ];
    
  //   let start = -1;
  //   for (const pattern of patterns) {
  //     start = lines.findIndex(line => pattern.test(line));
  //     if (start !== -1) break;
  //   }
    
  //   // If no specific section found, look for key analysis content
  //   if (start === -1) {
  //     start = lines.findIndex(line => 
  //       /(?:analysis|price|volume|trend|sentiment|recommendation)/i.test(line) &&
  //       line.length > 10
  //     );
  //   }
    
  //   // If still nothing found, show first substantial content
  //   if (start === -1) {
  //     start = lines.findIndex(line => line.trim().length > 20);
  //   }
    
  //   if (start === -1) return analysisResult; // Fallback to full result

  //   // Find end marker or take a reasonable chunk
  //   let end = lines.findIndex((line, index) => 
  //     index > start && (
  //       line.includes("*****") || 
  //       line.includes("---") ||
  //       /agent|strategy|execution|risk/i.test(line) && index > start + 5
  //     )
  //   );
    
  //   if (end === -1 || end - start < 5) {
  //     end = Math.min(start + 20, lines.length);
  //   }

  //   const result = lines.slice(start, end).join('\n').trim();
  //   return result || analysisResult;
  };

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

  // Format the output with improved markdown parsing
  const formatAgentOutput = (text: string) => {
    if (!text || text.trim() === "") {
      return (
        <div className="text-center text-muted-foreground py-8">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No specific data analyst output found.</p>
          <p className="text-sm mt-2">Analysis results are available in the main dashboard.</p>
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

  const dataAnalystOutput = extractDataAnalystOutput();
  const metrics = extractMetrics();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Data Analyst</h1>
        <Badge className={`status-${isRunning ? 'running' : 'done'}`}>
          {isRunning ? 'Running' : 'Done'}
        </Badge>
      </div>

      {/* Progress Bar */}
      {isRunning && (
        <div className="glass-card p-4 rounded-2xl">
          <Progress value={progress} className="w-full" />
        </div>
      )}

      {/* Key Metrics */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <h2 className="text-lg font-semibold">Key Metrics</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              {isRunning ? (
                <span className="text-muted-foreground">Calculating...</span>
              ) : metrics.price ? (
                `$${metrics.price}`
              ) : (
                <span className="text-muted-foreground">$0.00</span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">Current Price</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">
              {isRunning ? (
                <span className="text-muted-foreground">Fetching...</span>
              ) : metrics.volume ? (
                metrics.volume
              ) : (
                <span className="text-muted-foreground">0</span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">Volume</p>
          </div>
        </div>
        {(metrics.sentiment || metrics.prediction) && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-glass-border">
            {metrics.sentiment && (
              <div className="text-center">
                <p className="text-lg font-bold text-success">
                  {parseFloat(metrics.sentiment) >= 0 ? '+' : ''}{metrics.sentiment}
                </p>
                <p className="text-sm text-muted-foreground">Sentiment Score</p>
              </div>
            )}
            {metrics.prediction && (
              <div className="text-center">
                <p className={`text-lg font-bold ${
                  parseFloat(metrics.prediction) >= 0 ? 'text-success' : 'text-destructive'
                }`}>
                  {parseFloat(metrics.prediction) >= 0 ? '+' : ''}{metrics.prediction}
                </p>
                <p className="text-sm text-muted-foreground">Predicted Move</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-2 gap-4">
        <div className="chart-container">
          <div className="h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium text-primary">
                {metrics.prediction ? `${metrics.prediction} Move` : 'Price Trend'}
              </p>
            </div>
          </div>
        </div>
        <div className="chart-container">
          <div className="h-32 bg-gradient-to-br from-success/20 to-success/5 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-8 bg-success rounded opacity-60 mx-auto mb-2"></div>
              <p className="text-sm font-medium text-success">
                {metrics.sentiment ? `Sentiment: ${metrics.sentiment}` : 'Market Sentiment'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Agent Output */}
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle>Data Analyst Output</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full">
            {dataAnalystOutput && dataAnalystOutput.trim() ? (
              <div className="space-y-4">
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-4">
                  <p className="text-sm text-green-600 dark:text-green-400">
                    ✅ Showing Data Analyst Agent Output
                  </p>
                </div>
                {formatAgentOutput(dataAnalystOutput)}
              </div>
            ) : analysisResult ? (
              <div className="space-y-4">
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-4">
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    📋 Showing full analysis result (specific Data Analyst section not found)
                  </p>
                </div>
                {formatAgentOutput(analysisResult)}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No analysis results available yet.</p>
                <p className="text-sm mt-2">Run an analysis from the dashboard to see results here.</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Thinking Log */}
      {!analysisResult && (
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold">Thinking</h2>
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
        <Button variant="outline" className="flex-1 glass-card border-glass-border">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
        <Button variant="outline" className="flex-1 glass-card border-glass-border">
          <Share className="mr-2 h-4 w-4" />
          Share Insight
        </Button>
      </div>
    </div>
  );
}